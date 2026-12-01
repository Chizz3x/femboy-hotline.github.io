import React from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { API_ROUTES } from '../../routes';
import { TELEGRAM_BOT_NAME } from '../../const';
import { getUniqueId } from '../../scripts/unique-id-manager';
import { Auth } from '../../utils/auth';
import { useDispatch } from '../../store/store';
import { fetchUser } from '../../store/slices/user';

/**
 * Telegram Login Widget.
 *
 * Telegram renders its own iframe button — we can't reuse our MUI Button
 * because the OAuth popup requires a genuine user gesture on the widget
 * itself (a programmatic click is blocked by the browser, and the iframe is
 * cross-origin so we cannot click its contents from our page).
 */
const TelegramLoginButton = () => {
  const dispatch = useDispatch();
  const containerRef =
    React.useRef<HTMLDivElement>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    if (!TELEGRAM_BOT_NAME) {
      console.warn(
        'TELEGRAM_BOT_NAME is not set - Telegram login disabled',
      );
      return undefined;
    }

    const container = containerRef.current;
    if (!container) return undefined;

    // Telegram calls this global by name from its iframe.
    (window as any).onTelegramAuth = async (
      payload: any,
    ) => {
      try {
        const res = await axios.post(
          API_ROUTES.authTelegramConnect,
          payload,
          {
            headers: {
              Authorization: `Bearer ${Auth.getToken()}`,
              uniqueId: getUniqueId(),
            },
          },
        );
        if (res?.data?.data?.success) {
          toast('Telegram connected', {
            type: 'success',
          });
          dispatch(fetchUser());
        } else {
          toast(
            res?.data?.message ||
              'Failed to connect Telegram',
            { type: 'error' },
          );
        }
      } catch (err: any) {
        toast(
          err?.response?.data?.message ||
            'Failed to connect Telegram',
          { type: 'error' },
        );
      }
    };

    container.innerHTML = '';
    const script =
      document.createElement('script');
    script.src =
      'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute(
      'data-telegram-login',
      TELEGRAM_BOT_NAME,
    );
    script.setAttribute('data-size', 'medium');
    script.setAttribute('data-radius', '5');
    // Deliberately no data-request-access: identity only, same as Discord.
    script.setAttribute(
      'data-onauth',
      'onTelegramAuth(user)',
    );
    script.onload = () => setReady(true);
    container.appendChild(script);

    return () => {
      delete (window as any).onTelegramAuth;
      if (container) container.innerHTML = '';
    };
  }, []);

  return (
    <TelegramLoginButtonStyle>
      <div
        ref={containerRef}
        className="telegram-widget-slot"
      />
      {!ready ? (
        <span className="telegram-widget-hint">
          Loading Telegram…
        </span>
      ) : null}
    </TelegramLoginButtonStyle>
  );
};

export default TelegramLoginButton;

const TelegramLoginButtonStyle = styled.span`
  display: inline-flex;
  align-items: center;

  .telegram-widget-slot {
    display: inline-flex;
    min-height: 28px;

    iframe {
      border: none;
    }
  }

  .telegram-widget-hint {
    font-size: 12px;
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary};
  }
`;
