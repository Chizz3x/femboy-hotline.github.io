import { store } from '../store';
import { Auth } from '../../utils/auth';
import {
  fetchUser,
  logout,
} from '../slices/user';

// The session token is an HttpOnly cookie, so there is nothing to read here to
// decide "logged in". The cookie is sent with the request and the server
// answers 401 if it is missing or dead.
export default function userLifecycle() {
  // Only fetch once something says this browser may have a session. For an
  // anonymous visitor the request would 401 on every boot, which is noise.
  const init = async () => {
    if (await Auth.isAuthed())
      store.dispatch(fetchUser());
  };
  init();

  window.addEventListener('storage', (e) => {
    // `uniqueId` is still in localStorage and still a cross-tab signal.
    if (e.key === 'uniqueId') {
      if (localStorage.getItem('uniqueId')) {
        init();
      } else {
        store.dispatch(logout());
      }
    }
  });
}
