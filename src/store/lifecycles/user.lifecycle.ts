import { store } from '../store';
import { logout } from '../slices/user';

// AuthProvider is the single authority on the session: it asks the server and
// mirrors the answer into this store. Nothing here may check auth on its own —
// two independent checks is what let the header and the login redirect
// disagree about whether the user was signed in.
export default function userLifecycle() {
  window.addEventListener('storage', (e) => {
    // `uniqueId` is still in localStorage and still a cross-tab signal.
    if (e.key !== 'uniqueId') return;

    if (!localStorage.getItem('uniqueId')) {
      store.dispatch(logout());
      return;
    }

    // This tab's device id changed, so its session no longer matches. Ask the
    // authority again rather than issuing a competing request.
    window.dispatchEvent(
      new CustomEvent('checkAuth'),
    );
  });
}
