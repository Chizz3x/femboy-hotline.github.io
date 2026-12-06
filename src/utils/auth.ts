import axios from 'axios';
import { StatusCodes } from 'http-status-codes';
import { API_ROUTES } from '../routes';
import { getUniqueId } from '../scripts/unique-id-manager';

// The session token lives in an HttpOnly cookie set by the API, so page
// scripts (and this file) can never read it. What used to be `setAuth`,
// `getToken` and the two `isAuthed*` helpers collapse into "ask the server".
export class Auth {
  /**
   * Clears server-side session + cookie. Call on logout.
   *
   * `silent` on purpose: this runs on paths where the session may already be
   * gone (password reset revokes it server-side first). A failure here is
   * never something the user needs to see — the cookie is server-owned and a
   * stale one fails closed on the next request.
   */
  static async deleteAuth() {
    try {
      await axios.post(
        API_ROUTES.logout,
        undefined,
        {
          headers: { uniqueId: getUniqueId() },
          withCredentials: true,
          silent: true,
        },
      );
    } catch (error) {
      console.error(error);
    }
  }

  /**
   * The caller's user document, or null when not signed in. Used where the
   * role matters (the site-lock gate); `isAuthed` covers the boolean case.
   */
  static async currentUser() {
    try {
      const res = await axios.post(
        API_ROUTES.authenticate,
        undefined,
        {
          headers: { uniqueId: getUniqueId() },
          withCredentials: true,
          silent: true,
        },
      );
      const data = res?.data?.data;
      return data?.valid ? data.user : null;
    } catch (error: any) {
      // A 4xx just means "not logged in"; anything else is worth logging.
      if (
        error?.response?.status !==
        StatusCodes.UNAUTHORIZED
      )
        console.error(error);
      return null;
    }
  }

  /** True if the cookie still maps to a live, unbanned, verified session. */
  static async isAuthed() {
    return !!(await Auth.currentUser());
  }

  static check() {
    window.dispatchEvent(
      new CustomEvent('checkAuth'),
    );
  }
}
