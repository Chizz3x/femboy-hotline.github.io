import Pusher, { Channel } from 'pusher-js';
import axios from 'axios';
import { fetchNotifications } from '../slices/notifs';
import {
  PUSHER_CLUSTER,
  PUSHER_KEY,
} from '../../const';
import { API_ROUTES } from '../../routes';
import { getUniqueId } from '../../scripts/unique-id-manager';
import { store } from '../store';

let pusher: Pusher | null = null;
let channel: Channel | null = null;
let lastUserId: string | null = null;
let lastUniqueId: string | null = null;
let retryTimer: ReturnType<
  typeof setTimeout
> | null = null;

export default function notificationsLifecycle() {
  const onBeforeUnload = () => cleanup();

  const scheduleRetry = (userId: string) => {
    if (retryTimer) return;

    retryTimer = setTimeout(() => {
      retryTimer = null;
      const current =
        store.getState().user.user?._id ?? null;
      // Only reconnect if this user is still the signed-in one.
      if (current === userId && !pusher)
        connect(userId);
    }, 3000);
  };

  const connect = (userId: string) => {
    pusher = new Pusher(PUSHER_KEY, {
      cluster: PUSHER_CLUSTER,
      channelAuthorization: {
        endpoint: API_ROUTES.authPusher,
        transport: 'ajax',
        // pusher-js never sets withCredentials, so its own XHR cannot send
        // the HttpOnly session cookie and every auth would 401. Going through
        // axios, which has it enabled globally, keeps the cookie on the call.
        customHandler: (
          { socketId, channelName },
          callback,
        ) => {
          axios
            .post(
              API_ROUTES.authPusher,
              {
                socket_id: socketId,
                channel_name: channelName,
              },
              {
                headers: {
                  uniqueId:
                    lastUniqueId ?? getUniqueId(),
                },
              },
            )
            .then((res) =>
              callback(null, res.data),
            )
            .catch((error) =>
              callback(error, null),
            );
        },
      },
    });

    channel = pusher.subscribe(
      `private-user-${userId}`,
    );

    // Fires when the auth request is rejected. That does not mean the session
    // is gone — it may not have been confirmed yet — so re-check and retry.
    channel.bind(
      'pusher:subscription_error',
      () => {
        teardown();
        window.dispatchEvent(
          new CustomEvent('checkAuth'),
        );
        scheduleRetry(userId);
      },
    );

    channel.bind('new-notification', () => {
      store.dispatch(fetchNotifications());
    });
  };

  const teardown = () => {
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    channel?.unbind_all();
    channel = null;
    if (pusher) {
      pusher.disconnect();
      pusher = null;
    }
  };

  const cleanup = () => {
    teardown();
    window.removeEventListener(
      'beforeunload',
      onBeforeUnload,
    );
    lastUserId = null;
  };

  const sync = () => {
    const userId =
      store.getState().user.user?._id ?? null;
    const uniqueId = getUniqueId();

    // A changed device id invalidates the auth headers baked into the client.
    if (pusher && uniqueId !== lastUniqueId)
      cleanup();
    if (lastUserId && userId !== lastUserId)
      cleanup();

    if (!userId || pusher) return;

    // Only connect once the store has a user. AuthProvider is its only
    // writer, so this never fires on a stale persisted slice.
    lastUserId = userId;
    lastUniqueId = uniqueId;
    window.addEventListener(
      'beforeunload',
      onBeforeUnload,
    );
    connect(userId);
    store.dispatch(fetchNotifications());
  };

  store.subscribe(sync);
  sync();

  return cleanup;
}
