import React from 'react';
import { Button, TextField } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { ROUTES } from '../../routes';
import { API_URL } from '../../const';
import { getUniqueId } from '../../scripts/unique-id-manager';
import { Auth } from '../../utils/auth';
import { useAuth } from '../../components/contexts/auth';
import { useSiteStatus } from '../../components/contexts/site-status';
import yupValidationResolver from '../../utils/yupValidationResolver';
import schema from '../login/schema';
import { NLogin } from '../login/Login';
import { handleError } from '../../utils/handle-error';
import { useDispatch } from '../../store/store';
import { fetchUser } from '../../store/slices/user';

/**
 * Admin-only sign-in. Reachable while the site is locked, which is what makes
 * a lockdown reversible.
 */
const AdminLogin = () => {
  const navigate = useNavigate();
  const { executeRecaptcha } =
    useGoogleReCaptcha();
  const { refresh: refreshSite } =
    useSiteStatus();
  const auth = useAuth();
  const dispatch = useDispatch();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NLogin.IForm>({
    resolver: yupValidationResolver(schema()),
  });

  const onSubmit = handleSubmit(
    async (values) => {
      try {
        // Distinct action keeps admin sign-ins separable from normal ones in
        // the reCAPTCHA console. Slashes are allowed; colons are not.
        const recaptcha =
          await executeRecaptcha?.('admin/login');
        if (!recaptcha)
          throw Error('Google Recaptcha failed');

        await axios.post(
          `${API_URL}/user/admin-login`,
          // No "remember me" on this form; the backend still expects it.
          { ...values, rememberMe: false },
          {
            headers: {
              'grecaptcha-token': recaptcha,
              uniqueId: getUniqueId(),
            },
          },
        );

        // Token is an HttpOnly cookie; re-read the session and load the user
        // before navigating, or the admin page renders with stale state.
        await Auth.isAuthed();
        dispatch(fetchUser());
        Auth.check();

        await refreshSite();
        navigate(ROUTES.admin);
      } catch (error) {
        handleError(error, 'Could not sign in');
      }
    },
  );

  React.useEffect(() => {
    if (auth.loaded && auth.authed)
      navigate(ROUTES.admin);
  }, [auth.loaded, auth.authed, navigate]);

  return (
    <div
      style={{
        maxWidth: 380,
        margin: '80px auto',
        padding: '0 16px',
      }}
    >
      <h2>Admin sign in</h2>
      <form onSubmit={onSubmit} noValidate>
        <TextField
          label="Username or email"
          size="small"
          fullWidth
          required
          error={!!errors.usernameOrEmail}
          helperText={
            errors.usernameOrEmail?.message
          }
          inputProps={register('usernameOrEmail')}
        />
        <div style={{ height: 12 }} />
        <TextField
          label="Password"
          size="small"
          type="password"
          fullWidth
          required
          error={!!errors.password}
          helperText={errors.password?.message}
          inputProps={register('password')}
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: 16,
          }}
        >
          <Button
            type="submit"
            disabled={isSubmitting}
          >
            Sign in
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AdminLogin;
