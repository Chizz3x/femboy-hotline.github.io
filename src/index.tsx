import 'react-toastify/dist/ReactToastify.css';
import './icons.css';

import './setup-yup';

import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import Index from './pages';
import { signalSiteLocked } from './components/contexts/site-status';
import uniqueIdManager, {
  getUniqueId,
} from './scripts/unique-id-manager';
import {
  getApiErrorMessage,
  isExpectedApiError,
} from './utils/api-error';

// The session token is an HttpOnly cookie now, so every API call has to send
// cookies for it to reach the server. Doing it globally means no call site can
// forget it.
axios.defaults.withCredentials = true;

// Every request carries the device id. Issuing it here keeps the
// CSRF binding intact whatever renders first, so no call site can forget it.
uniqueIdManager();
axios.interceptors.request.use((config) => {
  config.headers.set('uniqueId', getUniqueId());
  return config;
});

/**
 * Toast policy.
 *
 * Errors are surfaced only for requests the user just caused: a submit, a
 * delete, a vote. Everything else — loading a page, the boot-time fetches, a
 * background refresh — fails silently, because a toast for those is noise
 * about something the user never asked for.
 *
 *  - `silent: true`  → never toast (explicit opt-out)
 *  - `notify: true`  → toast even for a read (explicit opt-in)
 *  - otherwise       → toast for non-GET requests only
 */
axios.interceptors.response.use(
  (response) => {
    // A locked site answers 503, but a handler could also report it in a body.
    if (response?.data?.locked === true)
      signalSiteLocked(response.data.message);
    return response;
  },
  (error) => {
    const body = error?.response?.data;

    // Lockdown beats any other handling: switch the UI immediately.
    if (body?.locked === true) {
      signalSiteLocked(body.message);
      return Promise.reject(error);
    }

    const status: number | undefined =
      error?.response?.status;
    const config = error?.config || {};
    const method: string = (
      config.method || 'get'
    ).toLowerCase();

    // 5xx and unexpected failures are bugs: always log, never show internals.
    if (!isExpectedApiError(status))
      console.error(error);

    const shouldToast =
      config.notify === true ||
      (config.silent !== true &&
        method !== 'get');

    if (!shouldToast)
      return Promise.reject(error);

    const message =
      getApiErrorMessage(error) ||
      (isExpectedApiError(status)
        ? 'Something went wrong'
        : 'Something went wrong. Please try again.');

    toast(message, { type: 'error' });

    return Promise.reject(error);
  },
);

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);

root.render(
  <React.StrictMode>
    <HashRouter>
      <Index />
    </HashRouter>
  </React.StrictMode>,
);
