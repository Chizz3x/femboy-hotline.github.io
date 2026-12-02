import React from 'react';
import { useForm } from 'react-hook-form';
import styled from 'styled-components';
import {
  Button,
  ButtonBase,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  TextField,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import axios from 'axios';
import { StatusCodes } from 'http-status-codes';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { handleError } from '../../utils/handle-error';
import yupValidationResolver from '../../utils/yupValidationResolver';
import schema from './schema';
import { CSSMediaSize } from '../../const';
import { API_ROUTES, ROUTES } from '../../routes';
import { getUniqueId } from '../../scripts/unique-id-manager';
import { Auth } from '../../utils/auth';
import { useDispatch } from '../../store/store';
import { fetchUser } from '../../store/slices/user';
import {
  Guide,
  NGuide,
} from '../../components/guide';

const guidePath: NGuide.IGuidePathItem[] = [
  {
    name: 'Home',
    route: ROUTES.home,
  },
  {
    name: 'Login',
    route: ROUTES.login,
  },
];

const getDefaultForm = (): NLogin.IForm => {
  return {
    usernameOrEmail: '',
    password: '',
    rememberMe: false,
  };
};

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    React.useState(false);

  const { executeRecaptcha } =
    useGoogleReCaptcha();

  const {
    register,
    handleSubmit,
    formState: {
      isSubmitting: isFormSubmitting,
      errors: formErrors,
    },
    reset: resetForm,
  } = useForm<NLogin.IForm>({
    resolver: yupValidationResolver(schema()),
    defaultValues: getDefaultForm(),
  });

  const dispatch = useDispatch();

  const onSubmit = handleSubmit(
    async (values) => {
      try {
        const token = await executeRecaptcha?.(
          'login',
        );

        if (token) {
          await axios.post(
            API_ROUTES.login,
            {
              ...values,
              uniqueId: getUniqueId(),
            },
            {
              headers: {
                'grecaptcha-token': token,
              },
            },
          );

          resetForm(getDefaultForm());

          // The token is an HttpOnly cookie, so nothing is stored locally —
          // but the in-memory state has to be told the session now exists.
          dispatch(fetchUser());

          // Re-checks with the server and releases the auth redirect guard.
          Auth.check();

          // The token arrived as an HttpOnly cookie; nothing to store here.
          // `rememberMe` is what the server used to pick the cookie's
          // lifetime, so both survive or expire together.
          navigate(ROUTES.home);
        } else
          throw Error('Google Recaptcha failed');
      } catch (error) {
        // The axios interceptor already surfaced API errors.
        handleError(error);
      }
    },
  );

  const onForgotPassword = () => {
    navigate(ROUTES.forgotPassword);
  };

  const onGoRegister = () => {
    navigate(ROUTES.register);
  };

  return (
    <LoginStyle>
      <Guide path={guidePath} />
      <div className="login-container">
        <div className="login-box">
          <h2>Login</h2>
          <form
            className="login-form"
            onSubmit={onSubmit}
          >
            <div className="fields">
              <div className="row">
                <TextField
                  helperText={
                    formErrors.usernameOrEmail
                      ?.message
                  }
                  error={
                    !!formErrors.usernameOrEmail
                      ?.message
                  }
                  size="small"
                  label="Username or Email"
                  inputProps={{
                    ...register(
                      'usernameOrEmail',
                    ),
                  }}
                />
              </div>
              <div className="row">
                <TextField
                  helperText={
                    formErrors.password?.message
                  }
                  error={
                    !!formErrors.password?.message
                  }
                  size="small"
                  label="Password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  InputProps={{
                    ...register('password'),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          aria-label="toggle password visibility"
                          onClick={() =>
                            setShowPassword(
                              (v) => !v,
                            )
                          }
                          onMouseDown={() =>
                            setShowPassword(
                              (v) => !v,
                            )
                          }
                        >
                          {showPassword ? (
                            <VisibilityIcon fontSize="small" />
                          ) : (
                            <VisibilityOffIcon fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </div>
              <div className="row">
                <FormControlLabel
                  control={
                    <Checkbox
                      {...register('rememberMe')}
                    />
                  }
                  label="Remember me"
                />
              </div>
              <div className="row">
                <ButtonBase
                  disableRipple
                  onClick={onForgotPassword}
                >
                  Forgot password?
                </ButtonBase>
              </div>
              <div className="row">
                <ButtonBase
                  disableRipple
                  onClick={onGoRegister}
                >
                  No account? Create one!
                </ButtonBase>
              </div>
            </div>
            <div className="buttons">
              <Button
                type="submit"
                disabled={isFormSubmitting}
              >
                Log in
              </Button>
            </div>
          </form>
        </div>
      </div>
    </LoginStyle>
  );
};

export namespace NLogin {
  export interface IForm {
    usernameOrEmail: string;
    password: string;
    rememberMe: boolean;
  }
}

export default Login;

const LoginStyle = styled.div`
  flex-shrink: 0;
  flex-grow: 1;
  padding: 20px 50px;
  display: flex;
  flex-direction: column;
  .login-container {
    flex-grow: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    .login-box {
      background-color: ${({ theme }) =>
        theme?.palette?.background_2?.default};
      padding: 20px 30px;
      border-radius: 10px;
      width: 100%;
      max-width: 500px;

      .login-form {
        margin: 20px 0;

        .fields {
          .row {
            > .MuiTextField-root {
              width: 100%;
            }
            &:not(:last-child) {
              margin-bottom: 15px;
            }
          }
        }

        .buttons {
          margin-top: 20px;
          display: flex;
          justify-content: flex-end;
        }
      }
    }
  }

  ${CSSMediaSize.tablet} {
    padding: 20px 20px;
  }
`;
