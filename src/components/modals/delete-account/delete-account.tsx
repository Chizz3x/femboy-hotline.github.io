import React from 'react';
import styled from 'styled-components';
import { Button, TextField } from '@mui/material';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { handleError } from '../../../utils/handle-error';
import { changeModals, NModals } from '../modals';
import { ModalLayout } from '../layout';
import {
  API_ROUTES,
  ROUTES,
} from '../../../routes';
import { Auth } from '../../../utils/auth';
import { useDispatch } from '../../../store/store';
import { logout } from '../../../store/slices/user';

const name = 'ModalDeleteAccount';
const Modal = (
  props: NModalDeleteAccount.IProps,
) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { executeRecaptcha } =
    useGoogleReCaptcha();

  const [password, setPassword] =
    React.useState<string>('');
  const [submitting, setSubmitting] =
    React.useState<boolean>(false);

  const closeModal = () => {
    window.dispatchEvent(
      changeModals({ [name]: null }),
    );
  };

  const onDelete = async () => {
    if (!password) {
      toast('Enter your password', {
        type: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      const recaptcha = await executeRecaptcha?.(
        'delete_account',
      );
      if (!recaptcha)
        throw Error('Google Recaptcha failed');

      await axios.post(
        API_ROUTES.deleteAccount,
        { password },
        {
          headers: {
            'grecaptcha-token': recaptcha,
          },
        },
      );

      dispatch(logout());
      Auth.check();
      // The settings modal stays mounted underneath this one.
      window.dispatchEvent(
        changeModals({
          [name]: null,
          ModalUserSettings: null,
        }),
      );
      toast('Account deleted', {
        type: 'success',
      });
      navigate(ROUTES.home);
    } catch (error) {
      handleError(
        error,
        'Could not delete account',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalLayout
      {...props}
      showHeader
      hideCloseButton
      title="Delete your account?"
      name={name}
    >
      <ModalDeleteAccountStyle>
        <p className="warning">
          This cannot be undone. Your account will
          be removed and you will be signed out.
        </p>
        <TextField
          size="small"
          fullWidth
          type="password"
          label="Current password"
          autoComplete="current-password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />
        <div className="buttons">
          <Button
            onClick={closeModal}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            onClick={onDelete}
            disabled={submitting}
            color="error"
          >
            Delete
          </Button>
        </div>
      </ModalDeleteAccountStyle>
    </ModalLayout>
  );
};

export { name, Modal };

export namespace NModalDeleteAccount {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  export interface IProps
    extends NModals.IDefaultProps {}
}

const ModalDeleteAccountStyle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;

  .warning {
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary};
  }

  .buttons {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
`;
