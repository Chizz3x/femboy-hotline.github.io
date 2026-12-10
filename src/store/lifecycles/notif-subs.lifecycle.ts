import { store } from '../store';
import {
  clearNotifSubs,
  fetchNotifSubs,
} from '../slices/notif-subs';

// Subscriptions belong to a signed-in user, so they follow the store rather
// than checking auth on their own — AuthProvider is the single authority.
export default function notifSubsLifecycle() {
  let lastUserId: string | null = null;

  store.subscribe(() => {
    const userId =
      store.getState().user.user?._id ?? null;
    if (userId === lastUserId) return;

    lastUserId = userId;

    if (userId) store.dispatch(fetchNotifSubs());
    else store.dispatch(clearNotifSubs());
  });

  window.addEventListener('storage', (e) => {
    // `uniqueId` is still localStorage and still a cross-tab signal.
    if (
      e.key === 'uniqueId' &&
      !localStorage.getItem('uniqueId')
    ) {
      store.dispatch(clearNotifSubs());
    }
  });
}
