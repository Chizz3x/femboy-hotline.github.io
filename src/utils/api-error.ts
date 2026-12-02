import { StatusCodes } from 'http-status-codes';

/**
 * Errors the API reports as a normal part of using the app — a wrong password,
 * an expired link, a duplicate card. These are shown to the user as a toast by
 * the axios interceptor.
 *
 * Anything else (500s, network failures, unexpected shapes) is a bug or an
 * outage: it is logged, and the user gets a generic message instead of
 * whatever the server happened to say.
 */
export const isExpectedApiError = (
  status?: number,
) =>
  !!status &&
  status >= StatusCodes.BAD_REQUEST &&
  status < StatusCodes.INTERNAL_SERVER_ERROR;

/** Pulls the human-readable message out of an axios error. */
export const getApiErrorMessage = (
  error: any,
): string | null => {
  const data = error?.response?.data;
  if (!data) return null;

  if (
    typeof data.message === 'string' &&
    data.message
  )
    return data.message;

  // Validation failures come back as { errors: { body: ['reason'] } }.
  if (
    data.errors &&
    typeof data.errors === 'object'
  ) {
    const fields = Object.values(
      data.errors,
    ).flat();
    if (fields.length)
      return `Invalid: ${fields.join(', ')}`;
  }

  return null;
};
