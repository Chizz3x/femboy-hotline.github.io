import { toast } from 'react-toastify';
import { getApiErrorMessage } from './api-error';

/**
 * Catch-block helper for actions the user triggered.
 *
 * The interceptor already decides whether an API error is worth a toast, so
 * anything that came back from the server is left to it. This handles the
 * cases the interceptor never sees: a thrown `Error` (e.g. reCAPTCHA failed),
 * or a network failure with no response.
 *
 * `fallback` is the specific "what the user tried to do" wording, e.g.
 * "Failed to create post".
 */
export const handleError = (
  error: any,
  fallback = 'Unknown error',
): void => {
  // From axios with a response: the interceptor already showed it (or chose
  // not to, for silent requests).
  if (error?.response) return;

  // `isAxiosError` without a response = network/CORS failure.
  if (error?.isAxiosError) {
    toast(
      'Network error. Please check your connection.',
      {
        type: 'error',
      },
    );
    return;
  }

  console.error(error);
  toast(
    getApiErrorMessage(error) ||
      error?.message ||
      fallback,
    {
      type: 'error',
    },
  );
};
