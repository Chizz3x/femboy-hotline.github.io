import React from 'react';
import {
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import styled from 'styled-components';
import axios from 'axios';
import { StatusCodes } from 'http-status-codes';
import { CircularProgress } from '@mui/material';
import { API_ROUTES, ROUTES } from '../../routes';

const Verify = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const token = params.get('token');

  const [success, setSuccess] =
    React.useState(false);
  const [error, setError] = React.useState(false);
  const [errorMessage, setErrorMessage] =
    React.useState('');
  const [errorCode, setErrorCode] =
    React.useState(0);

  // The verification token is single-use; React StrictMode would otherwise
  // fire this twice in development and the second call would fail.
  const verified = React.useRef(false);

  React.useEffect(() => {
    if (verified.current) return;
    (async () => {
      if (token) {
        verified.current = true;
        try {
          await axios.post(API_ROUTES.verify, {
            token,
          });

          setSuccess(true);
          setTimeout(() => {
            navigate(ROUTES.login);
          }, 5000);
        } catch (err: any) {
          // This page shows the failure inline rather than as a toast.
          setError(true);
          setErrorMessage(
            err?.response?.data?.message ||
              'Verification failed',
          );
          setErrorCode(
            err?.response?.data?.statusCode ||
              err?.response?.status ||
              StatusCodes.BAD_REQUEST,
          );
        }
      } else {
        setError(true);
        setErrorMessage('No token provided');
        setErrorCode(StatusCodes.BAD_REQUEST);
      }
    })();
  }, [token]);

  return (
    <RegisterStyle>
      {success ? (
        <div className="verify-success">
          <span className="success-text">
            Verification success, redirecting in 5
            seconds...
          </span>
        </div>
      ) : error ? (
        <div className="verify-error">
          <span className="error-code">
            {errorCode}
          </span>
          <span className="error-message">
            {errorMessage}
          </span>
          <span className="error-text">
            Something went wrong, could not verify
            your account
          </span>
        </div>
      ) : (
        <div className="verify-loading">
          <CircularProgress className="verifying-loader" />
          <span className="loading-text">
            Verifying
          </span>
        </div>
      )}
    </RegisterStyle>
  );
};

export namespace NVerify {
  //
}

export default Verify;

const RegisterStyle = styled.div`
  flex-shrink: 0;
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;

  .verifying-loader {
    color: ${({ theme }) =>
      theme?.palette?.primary?.main};
  }

  .verify-loading {
    display: flex;
    flex-direction: column;
    align-items: center;

    .loading-text {
      margin-top: 20px;
    }
  }

  .verify-success {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .verify-error {
    display: flex;
    flex-direction: column;
    align-items: center;

    .error-code {
      color: ${({ theme }) =>
        theme?.palette?.primary?.main};
      font-size: 2em;
    }

    .error-text {
      color: ${({ theme }) =>
        theme?.palette?.text?.secondary};
    }
  }
`;
