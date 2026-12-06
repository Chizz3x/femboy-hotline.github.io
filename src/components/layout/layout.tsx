import React from 'react';
import styled from 'styled-components';
import {
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Header } from '../header';
import { Footer } from '../footer';
import {
  NModals,
  modals as allModals,
  changeModals,
} from '../modals/modals';
import { sessionStorageSet } from '../../utils/session-storage';
import { VERSION, USER_ROLE } from '../../const';
import { ROUTES } from '../../routes';
import useWatchStorage from '../../utils/hooks/use-watch-storage';
import { useAuth } from '../contexts/auth';
import { useSiteStatus } from '../contexts/site-status';
import {
  SiteLocked,
  SiteLoading,
} from '../site-locked';

const Layout = (props: NLayout.IProps) => {
  const {
    children = null,
    showHeader = true,
    showFooter = true,
    // The 404 page sets this: a URL that does not exist should say exactly
    // that, never that the site is locked.
    bypassLock = false,
  } = props;

  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const site = useSiteStatus();

  // `refresh` is stable (useCallback with no deps), so keying on the path is
  // enough and avoids re-fetching on unrelated renders.
  const { refresh: refreshSite } = site;
  React.useEffect(() => {
    refreshSite();
  }, [location.pathname, refreshSite]);

  const isAdmin =
    auth.authed &&
    (auth.role ?? USER_ROLE.USER) <=
      USER_ROLE.ADMIN;

  // The admin sign-in page is the only way out of a lockdown, so it has to
  // render even when locked. `/admin` renders too, so a non-admin gets its
  // 404 instead of the lockdown screen.
  const isAdminArea =
    location.pathname === ROUTES.adminLogin ||
    location.pathname === ROUTES.admin;

  // Admins see the site as if nothing happened; so does a 404 page, which
  // must never be replaced by the lockdown message.
  const showLocked =
    site.locked &&
    !isAdmin &&
    !isAdminArea &&
    !bypassLock;

  const [hasRun, setHasRun] =
    React.useState<boolean>(false);
  const [modalsInit, setModalsInit] =
    React.useState<boolean>(false);

  const [modals, setModals] =
    React.useState<NModals.TModals>({});

  const dataLocal = useWatchStorage({
    type: 'local',
    keys: ['ageChecked'],
    withData: true,
  });
  const dataSession = useWatchStorage({
    type: 'session',
    keys: ['underage'],
    withData: true,
  });
  const isAgeChecked =
    dataLocal?.data?.ageChecked === 'true';
  const isUnderage =
    dataSession?.data?.underage === 'true';
  const isMaybeUnderage =
    dataSession?.data?.underage === null &&
    !isAgeChecked;

  React.useEffect(() => {
    if (modalsInit) {
      if (!hasRun) {
        setHasRun(true);
        if (
          !sessionStorage.getItem('first-visit')
        ) {
          sessionStorageSet(
            'first-visit',
            'false',
          );
          const shouldShowChangelog =
            localStorage.getItem(
              'changelog-hide',
            ) !== VERSION;
          if (shouldShowChangelog) {
            window.dispatchEvent(
              changeModals({
                ModalChangelog: { open: true },
              }),
            );
          }
        }
      }
    }
  }, [modalsInit]);

  React.useEffect(() => {
    const changeModalsInner = (
      event: WindowEventMap['changeModals'],
    ) => {
      setModals((modalsData) => ({
        ...modalsData,
        ...(typeof event?.detail === 'object' &&
        !Array.isArray(event?.detail)
          ? event?.detail
          : {}),
      }));
    };

    window.addEventListener(
      'changeModals',
      changeModalsInner,
    );

    setModalsInit(true);

    return () => {
      window.removeEventListener(
        'changeModals',
        changeModalsInner,
      );
    };
  }, []);

  React.useEffect(() => {
    if (
      isUnderage &&
      location.pathname !== ROUTES.safePlace
    ) {
      navigate(ROUTES.safePlace);
      return;
    }

    // Signed-in users have nothing to do on the login or register pages.
    // Wait for `loaded` or an unauthenticated visitor gets bounced while the
    // token check is still in flight.
    if (
      auth.loaded &&
      auth.authed &&
      (location.pathname === ROUTES.login ||
        location.pathname === ROUTES.register)
    ) {
      navigate(ROUTES.home);
      return;
    }

    // `/user` with no id is "my profile". A logged-out visitor has none, so
    // show the login page instead of an empty shell. Pages with an id
    // (`/user/<username>`) stay public.
    if (
      auth.loaded &&
      !auth.authed &&
      location.pathname === ROUTES.user
    ) {
      navigate(ROUTES.login);
      return;
    }

    if (!isAgeChecked && isMaybeUnderage) {
      window.dispatchEvent(
        changeModals({
          ModalUnderageCheck: { open: true },
        }),
      );
    }
  }, [
    dataSession?.seed,
    location.pathname,
    auth.loaded,
    auth.authed,
  ]);

  // Wait for both the lock status and the session before deciding what to
  // render. Knowing only one of them makes the wrong screen flash: unlocked
  // first for a locked site, locked first for an admin.
  if (!site.loaded || !auth.loaded)
    return <SiteLoading />;

  if (showLocked)
    return <SiteLocked message={site.message} />;

  return (
    <LayoutStyle id="root-container">
      {allModals.map((modal, index) =>
        modal.name in modals &&
        modals?.[modal.name] ? (
          <modal.Modal
            key={index}
            {...(modals[modal.name] as any)}
          />
        ) : null,
      )}
      {(!isUnderage && !isMaybeUnderage) ||
      location.pathname === ROUTES.safePlace ? (
        <>
          {showHeader &&
          !isUnderage &&
          !isMaybeUnderage ? (
            <Header />
          ) : null}
          {/* Scroller for page content, kept separate from the header so
              collapsing the header can never change this element's
              scroll geometry (which caused scroll-position jitter). */}
          <LayoutContentStyle id="content-scroller">
            {/* Wrapper so every page grows to fill the viewport. Without it
                short pages leave the footer floating mid-screen. */}
            <LayoutPageStyle>
              {children}
            </LayoutPageStyle>
            {showFooter &&
            !isUnderage &&
            !isMaybeUnderage ? (
              <Footer />
            ) : null}
          </LayoutContentStyle>
        </>
      ) : null}
    </LayoutStyle>
  );
};

export { Layout };

export namespace NLayout {
  export interface IProps {
    children?: JSX.Element;
    padding?: boolean;
    showHeader?: boolean;
    showFooter?: boolean;
    /** Skip the lockdown gate entirely (used by the 404 page). */
    bypassLock?: boolean;
  }
}

const LayoutStyle = styled.div`
  height: 100vh;
  width: 100vw;
  display: flex;
  overflow: hidden;
  flex-direction: column;

  @function hexToRGB($hex) {
    @return red($hex), green($hex), blue($hex);
  }
`;

const LayoutContentStyle = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
`;

// Grows to fill the space above the footer, so the footer is pinned to the
// bottom of the viewport on short pages.
const LayoutPageStyle = styled.div`
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;

  > * {
    flex-grow: 1;
  }
`;
