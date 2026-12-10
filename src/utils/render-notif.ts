import {
  NOTIF_DATA,
  NOTIF_GOTO,
} from './notif-types';
import placeNotifData from './place-notif-data';
import buildRoute from './build-route';

/**
 * Everything a notification renderer needs, derived in one place so the
 * header dropdown and the notifications page cannot drift apart.
 */
export const renderNotif = (notif: any) => {
  const data = NOTIF_DATA[notif?.type];
  // Types with no destination at all (e.g. the welcome message).
  const route =
    NOTIF_GOTO[notif?.go_to || data?.goTo];

  return {
    ...data,
    name: data?.name || 'Unknown',
    message:
      placeNotifData(
        data?.message,
        notif?.params,
      ) || '-',
    href: route
      ? buildRoute(route, notif?.params, false)
      : undefined,
  };
};
