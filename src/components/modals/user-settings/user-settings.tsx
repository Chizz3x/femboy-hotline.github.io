import React from 'react';
import styled from 'styled-components';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  IconButton,
  InputAdornment,
  TextField,
} from '@mui/material';
import {
  Controller,
  useForm,
} from 'react-hook-form';
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';
import useAxios from 'axios-hooks';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { changeModals, NModals } from '../modals';
import { ModalLayout } from '../layout';
import yupValidationResolver from '../../../utils/yupValidationResolver';
import schema from './schema';
import {
  API_ROUTES,
  ROUTES,
} from '../../../routes';
import { Auth } from '../../../utils/auth';
import { getUniqueId } from '../../../scripts/unique-id-manager';
import IconDiscord from '../../icons/icon-discord';
import IconTelegram from '../../icons/icon-telegram';
import TelegramLoginButton from '../../telegram-login-button';
import {
  DISCORD_AUTH_REDIRECT,
  DISCORD_AUTH_SCOPE,
  DISCORD_CLIENT_ID,
  TELEGRAM_BOT_NAME,
} from '../../../const';
import {
  useDispatch,
  useSelector,
} from '../../../store/store';
import { fetchUser } from '../../../store/slices/user';

const getDefaultForm = (
  props?: Partial<NModalUserSettings.IForm>,
): NModalUserSettings.IForm => {
  return {
    email: '',
    username: '',
    password: '',
    ...props,
  };
};

const name = 'ModalUserSettings';
const Modal = (
  props: NModalUserSettings.IProps,
) => {
  const { user } = useSelector((st) => st.user);
  const dispatch = useDispatch();

  const navigate = useNavigate();

  const [openAccordion, setOpenAccordion] =
    React.useState<string>('generic');

  const openAccordionHandler = (id: string) => {
    setOpenAccordion(id);
  };

  const [, updateUserSettings] = useAxios(
    {
      method: 'POST',
      url: API_ROUTES.updateUserSettings,
    },
    { manual: true, autoCancel: true },
  );

  const [
    showCurrentPassword,
    setShowCurrentPassword,
  ] = React.useState<boolean>(false);

  const closeModal = () => {
    window.dispatchEvent(
      changeModals({ [name]: null }),
    );
  };

  const {
    handleSubmit,
    formState: { errors: formErrors },
    register,
    reset: resetForm,
    control,
  } = useForm<NModalUserSettings.IForm>({
    resolver: yupValidationResolver(schema()),
    defaultValues: getDefaultForm(),
  });

  const onSubmit = handleSubmit(
    async (values) => {
      const resp = await updateUserSettings({
        headers: {
          uniqueId: getUniqueId(),
        },
        data: {
          ...values,
        },
      });

      if (resp?.data?.data?.success) {
        toast('Settings updated', {
          type: 'success',
        });
        dispatch(fetchUser());
        closeModal();
      }
    },
  );

  const doConnect = async (
    type: 'discord' | 'telegram',
  ) => {
    switch (type) {
      case 'discord': {
        // The backend issues a single-use, short-lived state bound to this
        // user; it is what the callback uses to decide whose account to link.
        try {
          const stateResp = await axios.get(
            API_ROUTES.authDiscordState,
            {
              headers: {
                uniqueId: getUniqueId(),
              },
            },
          );
          const state =
            stateResp?.data?.data?.state;
          if (!state) {
            toast(
              'Could not start Discord connect',
              {
                type: 'error',
              },
            );
            return;
          }
          window.location.href = `https://discord.com/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&response_type=code&redirect_uri=${DISCORD_AUTH_REDIRECT}&scope=${DISCORD_AUTH_SCOPE}&state=${state}`;
        } catch (err) {
          console.error(err);
          toast(
            'Could not start Discord connect',
            {
              type: 'error',
            },
          );
        }
        break;
      }
      default:
        break;
    }
  };

  // Telegram has no OAuth2 — it hands back a signed payload from its Login
  // Widget, which we forward to the backend for HMAC verification.
  const doDisconnect = async (
    type: 'discord' | 'telegram',
  ) => {
    switch (type) {
      case 'discord': {
        try {
          await axios.post(
            API_ROUTES.authDiscordDisconnect,
            undefined,
            {
              headers: {
                uniqueId: getUniqueId(),
              },
            },
          );
        } catch (err) {
          console.error('Something went wrong');
        }
        dispatch(fetchUser());
        break;
      }
      case 'telegram': {
        try {
          await axios.post(
            API_ROUTES.authTelegramDisconnect,
            undefined,
            {
              headers: {
                uniqueId: getUniqueId(),
              },
            },
          );
        } catch (err) {
          console.error('Something went wrong');
        }
        dispatch(fetchUser());
        break;
      }
      default:
        break;
    }
  };

  // A password change starts with an email request: the reset link carries
  // the token that /reset-password needs. Going there directly leaves the
  // page with no token, where submitting does nothing.
  const goResetPassword = () => {
    navigate(ROUTES.forgotPassword);
    closeModal();
  };

  // Opens on top of this modal; closing the settings modal would unmount
  // both, so the confirmation is keyed separately.
  const openDeleteAccount = () => {
    window.dispatchEvent(
      changeModals({
        ModalDeleteAccount: { open: true },
      }),
    );
  };

  React.useEffect(() => {
    resetForm(
      getDefaultForm({
        email: user?.email || '',
        username: user?.username || '',
      }),
    );
  }, [user]);

  return (
    <ModalLayout
      {...props}
      showHeader
      hideCloseButton
      title="Settings"
      name={name}
      width="500px"
    >
      <ModalUserSettingsStyle>
        <form>
          <div className="form-body">
            <Accordion
              expanded={
                openAccordion === 'generic'
              }
              onChange={() =>
                openAccordionHandler('generic')
              }
            >
              <AccordionSummary>
                <h3>Generic</h3>
              </AccordionSummary>
              <AccordionDetails>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      helperText={
                        formErrors.email?.message
                      }
                      error={
                        !!formErrors.email
                          ?.message
                      }
                      size="small"
                      label="Email"
                    />
                  )}
                />
                <Controller
                  name="username"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      helperText={
                        formErrors.username
                          ?.message
                      }
                      error={
                        !!formErrors.username
                          ?.message
                      }
                      size="small"
                      label="Username"
                    />
                  )}
                />
              </AccordionDetails>
            </Accordion>
            <Accordion
              expanded={
                openAccordion === 'connections'
              }
              onChange={() =>
                openAccordionHandler(
                  'connections',
                )
              }
            >
              <AccordionSummary>
                <h3>Connections</h3>
              </AccordionSummary>
              <AccordionDetails>
                <div className="connection-row">
                  <h4>
                    <IconDiscord /> Discord
                    {user?.discord ? (
                      <span className="user-discord-username">
                        {user?.discord?.username}
                      </span>
                    ) : null}
                  </h4>
                  <div className="connection-row-buttons">
                    <Button
                      size="small"
                      onClick={() =>
                        doConnect('discord')
                      }
                    >
                      {user?.discord
                        ? 'Update'
                        : 'Connect'}
                    </Button>
                    <Button
                      size="small"
                      disabled={!user?.discord}
                      onClick={() =>
                        doDisconnect('discord')
                      }
                    >
                      Disconnect
                    </Button>
                  </div>
                </div>
                <div className="connection-row">
                  <h4>
                    <IconTelegram /> Telegram
                    {user?.telegram ? (
                      <span className="user-discord-username">
                        @
                        {user?.telegram
                          ?.username ||
                          user?.telegram
                            ?.first_name}
                      </span>
                    ) : null}
                  </h4>
                  <div className="connection-row-buttons">
                    {/* Telegram requires a real user click on its own iframe:
                        it is cross-origin (contentDocument is null) and a
                        script-initiated click is not a user gesture, so the
                        OAuth popup would be blocked, so Telegram's own button
                        is shown and must be clicked directly. */}
                    <TelegramLoginButton />
                    <Button
                      size="small"
                      disabled={!user?.telegram}
                      onClick={() =>
                        doDisconnect('telegram')
                      }
                    >
                      Disconnect
                    </Button>
                  </div>
                </div>
              </AccordionDetails>
            </Accordion>
            <div className="form-security">
              <h3>Security</h3>
              <div className="security-buttons">
                <Button onClick={goResetPassword}>
                  Reset password
                </Button>
                <Button
                  color="error"
                  onClick={openDeleteAccount}
                >
                  Delete account
                </Button>
              </div>
            </div>
            <div className="non-form">
              <h3>Confirm</h3>
              <TextField
                helperText={
                  formErrors.password?.message
                }
                error={
                  !!formErrors.password?.message
                }
                size="small"
                label="Current password"
                type={
                  showCurrentPassword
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
                          setShowCurrentPassword(
                            (v) => !v,
                          )
                        }
                        onMouseDown={() =>
                          setShowCurrentPassword(
                            (v) => !v,
                          )
                        }
                      >
                        {showCurrentPassword ? (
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
          </div>
          <div className="buttons">
            <Button onClick={closeModal}>
              Close
            </Button>
            <Button onClick={onSubmit}>
              Save
            </Button>
          </div>
        </form>
      </ModalUserSettingsStyle>
    </ModalLayout>
  );
};

export { name, Modal };

export namespace NModalUserSettings {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  export interface IProps
    extends NModals.IDefaultProps {
    //
  }

  export interface IForm {
    email: string;
    username: string;
    password: string;
  }
}

const ModalUserSettingsStyle = styled.div`
  .form-body {
    display: flex;
    flex-direction: column;
    row-gap: 15px;
    > * {
      display: flex;
      flex-direction: column;
      row-gap: 10px;
    }
  }
  .MuiAccordion-root {
    &.Mui-expanded {
      margin: 0;
    }
    .MuiAccordionSummary-root {
      //
    }
    .MuiAccordionDetails-root {
      display: flex;
      flex-direction: column;
      row-gap: 10px;
    }
  }
  .user-discord-username {
    margin-left: 5px;
    font-size: 12px;
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary};
  }
  .connection-row {
    > h4 {
      margin-bottom: 5px;
    }
    .connection-row-buttons {
      display: flex;
      column-gap: 5px;
    }
  }
  .buttons {
    margin-top: 10px;
    display: flex;
    justify-content: flex-end;
  }
`;
