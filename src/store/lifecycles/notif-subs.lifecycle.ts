import { store } from '../store';
import { Auth } from '../../utils/auth';
import {
  clearNotifSubs,
  fetchNotifSubs,
} from '../slices/notif-subs';

// The session token is an HttpOnly cookie, so there is nothing to read here to
// decide "logged in". The cookie is sent with the request and the server
// answers 401 if it is missing or dead.
export default function notifSubsLifecycle() {
  // Same reasoning as user.lifecycle: never fire a guaranteed-401 request on
  // boot for a visitor with no session.
  const init = async () => {
    if (await Auth.isAuthed())
      store.dispatch(fetchNotifSubs());
  };
  init();

  window.addEventListener('storage', (e) => {
    // `uniqueId` is still in localStorage and still a cross-tab signal.
    if (e.key === 'uniqueId') {
      if (localStorage.getItem('uniqueId')) {
        init();
      } else {
        store.dispatch(clearNotifSubs());
      }
    }
  });
}
