import React from 'react';
import styled, {
  useTheme,
} from 'styled-components';
import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  IconButton,
  MenuItem,
  Menu,
  Button,
  Badge,
  Avatar,
  Skeleton,
  useMediaQuery,
} from '@mui/material';
import {
  CardGiftcard as CardGiftcardIcon,
  Contacts as ContactsIcon,
  Home as HomeIcon,
  Info as InfoIcon,
  Menu as MenuIcon,
  AutoStories as AutoStoriesIcon,
  PersonAdd as PersonAddIcon,
  Login as LoginIcon,
  Logout as LogoutIcon,
  Person as PersonIcon,
  Forum as ForumIcon,
  Groups as GroupsIcon,
} from '@mui/icons-material';
import axios from 'axios';
import {
  CSSMediaSize,
  PHONE_NUMBER,
} from '../../const';
import { API_ROUTES, ROUTES } from '../../routes';
import { Auth } from '../../utils/auth';
import getUserPicture from '../../utils/get-user-picture';
import NotifMenu from './components/notif-menu';
import {
  useDispatch,
  useSelector,
} from '../../store/store';
import { logout } from '../../store/slices/user';

// One breakpoint for both the JS flag (which nav to render) and the CSS rules.
// If these disagree, markup and styling mix and the header breaks.
const HEADER_COLLAPSE_BREAKPOINT = 1150;
const HEADER_COLLAPSE_QUERY = `(max-width: ${HEADER_COLLAPSE_BREAKPOINT}px)`;
const HEADER_COLLAPSE_MQ = `@media only screen and ${HEADER_COLLAPSE_QUERY}`;

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();

  const { user, loading: userDataLoading } =
    useSelector((st) => st.user);

  const dispatch = useDispatch();

  const isTablet = useMediaQuery(
    HEADER_COLLAPSE_QUERY,
  );

  const [currentRoute, setCurrentRoute] =
    React.useState('');
  const [mobileMenuAnchor, setMobileMenuAnchor] =
    React.useState<null | HTMLElement>(null);
  // Mobile only: hide the brand row once the user scrolls a little way down.
  const [condensed, setCondensed] =
    React.useState(false);

  const linkExclusions = user
    ? ['goRegister', 'goLogin']
    : ['doLogout'];

  const getLinks = (exclude: string[] = []) => {
    return [
      {
        id: 'goHome',
        name: 'Home',
        route: ROUTES.home,
        active_check: ROUTES.home,
        icon: <HomeIcon />,
      },
      {
        id: 'goForum',
        name: 'Forum',
        route: ROUTES.forum,
        active_check: ROUTES.forum,
        icon: <ForumIcon />,
      },
      {
        id: 'goCommunity',
        name: 'Community',
        route: ROUTES.community,
        active_check: ROUTES.community,
        icon: <GroupsIcon />,
      },
    ].filter(
      (f) =>
        f.route && !exclude.includes(f.route),
    ) as NHeader.ILink[];
  };

  const getMoreLinks = (
    exclude: string[] = [],
  ) => {
    return [
      {
        id: 'goProfile',
        name: 'Profile',
        // There is no profile to show while logged out — send people to log
        // in rather than to a signup form.
        route: user ? ROUTES.user : ROUTES.login,
        active_check: ROUTES.user,
        icon: <PersonIcon />,
        group: 'Account',
      },
      {
        id: 'goAbout',
        name: 'About',
        route: ROUTES.about,
        active_check: ROUTES.about,
        icon: <InfoIcon />,
        group: 'About the site',
      },
      {
        id: 'goCrashCourse',
        name: 'Crash course',
        route: ROUTES.crashCourse,
        active_check: ROUTES.crashCourse,
        icon: <AutoStoriesIcon />,
        group: 'About the site',
      },
      {
        id: 'goContact',
        name: 'Contact',
        route: ROUTES.contact,
        active_check: ROUTES.contact,
        icon: <ContactsIcon />,
        group: 'About the site',
      },
      {
        id: 'goDonate',
        name: 'Donate',
        route: ROUTES.donate,
        active_check: ROUTES.donate,
        icon: <CardGiftcardIcon />,
        group: 'Support us',
      },
      {
        id: 'goRegister',
        name: 'Register',
        route: ROUTES.register,
        active_check: ROUTES.register,
        icon: <PersonAddIcon />,
        group: 'Account',
      },
      {
        id: 'goLogin',
        name: 'Login',
        route: ROUTES.login,
        active_check: ROUTES.login,
        icon: <LoginIcon />,
        group: 'Account',
      },
      {
        id: 'doLogout',
        name: 'Logout',
        icon: <LogoutIcon />,
        group: 'Account',
        fn: async () => {
          if (typeof window !== 'undefined') {
            // deleteAuth already calls the logout endpoint and clears the
            // server-side cookie; calling it twice made the second request
            // fail and toast.
            await Auth.deleteAuth();

            // Drop the local user so the UI updates without a reload.
            dispatch(logout());

            // Others tabs / the lifecycle listen for this.
            Auth.check();

            navigate(ROUTES.home);
          }
        },
      },
    ].filter(
      (f) => f.id && !exclude.includes(f.id),
    ) as NHeader.ILink[];
  };

  const moreLinks = getMoreLinks(linkExclusions);
  const links = getLinks(linkExclusions);

  // Shared by the tablet and burger menus so they stay identical.
  const renderMenuItems = (
    rawItems: NHeader.ILink[],
  ) => {
    // Keep each group contiguous, ordered by first appearance.
    const order: string[] = [];
    rawItems.forEach((it) => {
      if (it.group && !order.includes(it.group))
        order.push(it.group);
    });
    const items = [...rawItems].sort(
      (a, b) =>
        order.indexOf(a.group || '') -
        order.indexOf(b.group || ''),
    );

    return items.map((link, index) => {
      if (!link.route && !link.fn) return null;

      const showGroup =
        !!link.group &&
        link.group !== items[index - 1]?.group;

      return (
        <React.Fragment key={link.id}>
          {showGroup ? (
            <li
              className="menu-group-label"
              role="presentation"
            >
              {link.group}
            </li>
          ) : null}
          <MenuItem
            className="menu-item"
            onClick={() => toggleMobileMenu()}
          >
            <Button
              endIcon={link.icon}
              disableRipple
              className={[
                'header-mobile-btn',
                currentRoute === link.active_check
                  ? 'active'
                  : '',
              ].join(' ')}
              color="inherit"
              onClick={
                link.fn ||
                (() => {
                  navigate(
                    link.route || ROUTES.home,
                  );
                })
              }
            >
              {link.name}
            </Button>
          </MenuItem>
        </React.Fragment>
      );
    });
  };

  const toggleMobileMenu = (
    event?: React.MouseEvent<HTMLElement>,
  ) => {
    if (userDataLoading) return;
    setMobileMenuAnchor((state) =>
      state ? null : event?.currentTarget || null,
    );
  };

  // const { data: repPinnedData } = useWatchStorage(
  //	{
  //		keys: ['rep-pinned'],
  //		type: 'local',
  //		withData: true,
  //	},
  // );

  // const toggleRepPin = () => {
  //	const pinned =
  //		localStorage.getItem('rep-pinned');
  //	if (pinned) {
  //		localStorageRemove('rep-pinned');
  //	} else {
  //		localStorageSet('rep-pinned', 'true');
  //	}
  // };

  React.useEffect(() => {
    if (location.pathname) {
      setCurrentRoute(location.pathname);
    }
  }, [location.pathname]);

  React.useEffect(() => {
    // The header sits outside #content-scroller, so changing its height no
    // longer affects scroll geometry — no clamping, no jitter.
    const scroller = document.getElementById(
      'content-scroller',
    );
    if (!scroller) return undefined;

    const CONDENSE_AT = 120;
    const EXPAND_AT = 40;

    const onScroll = () => {
      const y = scroller.scrollTop;
      setCondensed((prev) => {
        if (!prev && y > CONDENSE_AT) return true;
        if (prev && y < EXPAND_AT) return false;
        return prev;
      });
    };

    onScroll();
    scroller.addEventListener(
      'scroll',
      onScroll,
      {
        passive: true,
      },
    );

    return () =>
      scroller.removeEventListener(
        'scroll',
        onScroll,
      );
  }, []);

  return (
    <HeaderStyle
      id="root-header"
      $condensed={condensed}
    >
      {/* {authed && userData ? (
        <div
          className={classes(
            'rep-data',
            repPinnedData['rep-pinned'] === 'true'
              ? 'rep-pinned'
              : '',
          )}
        >
          <div className="rep-data-handle">
            <DragHandleIcon
              onClick={toggleRepPin}
            />
          </div>
          <table className="rep-data-table">
            <tbody>
              <tr>
                <td>RP</td>
                <td>{user?.rp || 0}</td>
              </tr>
              <tr>
                <td>FP</td>
                <td>{user?.points || 0}</td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : null} */}
      <div className="container container-left">
        {!(isTablet && condensed) ? (
          <Link to={ROUTES.home}>
            <div className="container-parts">
              <img
                alt="favicon"
                className="icon"
                src="/favicon.png"
              />
              <div className="tab tab-main">
                <i>Femboy Hotline</i>
              </div>
            </div>
          </Link>
        ) : null}
        {isTablet && condensed ? (
          <Link
            to={ROUTES.home}
            className="header-brand-compact"
            aria-label="Femboy Hotline"
          >
            <img
              alt="Femboy Hotline"
              className="icon"
              src="/favicon.png"
            />
          </Link>
        ) : null}
        <div className="container-parts menu-info">
          <span className="call-text">
            <span>Call us today!</span>
            {/* <span
              className="fake-link"
              onClick={() =>
                toast('It aint real...', {
                  type: 'info',
                })
              }
            >
              {PHONE_NUMBER}
            </span> */}
            <a
              className="fake-link"
              href={`tel:${PHONE_NUMBER}`}
            >
              {PHONE_NUMBER}
            </a>
          </span>
          {isTablet ? (
            <div className="mobile-menu">
              {user ? <NotifMenu /> : null}
              <IconButton
                id="mobile-menu"
                onClick={toggleMobileMenu}
              >
                {user || userDataLoading ? (
                  <Badge
                    overlap="circular"
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'right',
                    }}
                    badgeContent={
                      <MenuIcon
                        className="menu-icon-on-avatar"
                        sx={{
                          fill: theme?.palette
                            ?.text?.primary,
                          padding: '3px',
                          height: '18px',
                          width: '18px',
                        }}
                      />
                    }
                  >
                    {userDataLoading ? (
                      <Skeleton
                        variant="circular"
                        width={40}
                        height={40}
                      />
                    ) : (
                      <Avatar
                        alt={user.username}
                        src={getUserPicture(user)}
                      />
                    )}
                  </Badge>
                ) : (
                  <MenuIcon
                    sx={{
                      fill: theme?.palette?.text
                        ?.primary,
                    }}
                  />
                )}
              </IconButton>
              <MenuStyle
                disablePortal
                anchorOrigin={{
                  horizontal: 'right',
                  vertical: 'bottom',
                }}
                transformOrigin={{
                  horizontal: 'right',
                  vertical: 'top',
                }}
                MenuListProps={{
                  'aria-labelledby':
                    'mobile-menu',
                }}
                anchorEl={mobileMenuAnchor}
                open={!!mobileMenuAnchor}
                onClose={() => toggleMobileMenu()}
                // PaperProps={{
                //  style: {
                //    maxHeight: ITEM_HEIGHT * 4.5,
                //    width: "20ch",
                //  },
                // }}
              >
                {renderMenuItems([
                  ...links,
                  ...moreLinks,
                ])}
              </MenuStyle>
            </div>
          ) : null}
        </div>
      </div>
      {!isTablet ? (
        <div className="container container-right">
          <div className="container-parts">
            <div className="header-buttons">
              {links.map((link) =>
                link.route || link.fn ? (
                  link.route ? (
                    <Link
                      key={link.id}
                      to={link.route}
                    >
                      <Button
                        startIcon={link.icon}
                        disableRipple
                        className={[
                          'header-btn',
                          currentRoute ===
                          link.active_check
                            ? 'active'
                            : '',
                        ].join(' ')}
                        color="inherit"
                      >
                        {link.name}
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      startIcon={link.icon}
                      disableRipple
                      className={[
                        'header-btn',
                        currentRoute ===
                        link.active_check
                          ? 'active'
                          : '',
                      ].join(' ')}
                      onClick={link.fn}
                      color="inherit"
                    >
                      {link.name}
                    </Button>
                  )
                ) : null,
              )}
            </div>
            {user ? <NotifMenu /> : null}
            <div className="burger-menu">
              <IconButton
                id="burger-menu"
                onClick={toggleMobileMenu}
              >
                {user || userDataLoading ? (
                  <Badge
                    overlap="circular"
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'right',
                    }}
                    badgeContent={
                      <MenuIcon
                        className="menu-icon-on-avatar"
                        sx={{
                          fill: theme?.palette
                            ?.text?.primary,
                          padding: '3px',
                          height: '18px',
                          width: '18px',
                        }}
                      />
                    }
                  >
                    {userDataLoading ? (
                      <Skeleton
                        variant="circular"
                        width={40}
                        height={40}
                      />
                    ) : (
                      <Avatar
                        alt={user.username}
                        src={getUserPicture(user)}
                      />
                    )}
                  </Badge>
                ) : (
                  <MenuIcon
                    sx={{
                      fill: theme?.palette?.text
                        ?.primary,
                    }}
                  />
                )}
              </IconButton>
              <MenuStyle
                disablePortal
                anchorOrigin={{
                  horizontal: 'right',
                  vertical: 'bottom',
                }}
                transformOrigin={{
                  horizontal: 'right',
                  vertical: 'top',
                }}
                MenuListProps={{
                  'aria-labelledby':
                    'burger-menu',
                }}
                anchorEl={mobileMenuAnchor}
                open={!!mobileMenuAnchor}
                onClose={() => toggleMobileMenu()}
              >
                {renderMenuItems(moreLinks)}
              </MenuStyle>
            </div>
          </div>
        </div>
      ) : null}
    </HeaderStyle>
  );
};

export { Header };

export namespace NHeader {
  export interface ILink {
    id: string;
    name: string;
    route?: string;
    active_check?: string;
    icon?: JSX.Element;
    fn?: () => any;
    /** Section label rendered above this item in the dropdown. */
    group?: string;
  }
}

const MenuStyle = styled(Menu)`
  .MuiPaper-root {
    background-color: ${({ theme }) =>
      theme?.palette?.background_2?.default};
    min-width: 100px;
    max-height: 300px;
    > ul {
      > li {
        justify-content: flex-end;
      }
    }
  }
  ::-webkit-scrollbar-thumb {
    background-color: ${({ theme }) =>
      theme?.palette?.primary?.main};
  }
`;

const HeaderStyle = styled.div<{
  $condensed: boolean;
}>`
  max-width: 100%;
  box-shadow: 0 0 5px var(--c-p);
  background-color: ${({ theme }) =>
    theme?.palette?.background?.default};
  border-top: 4px solid
    ${({ theme }) =>
      theme?.palette?.primary?.dark};
  position: sticky;
  min-height: auto;
  top: 0;
  z-index: 999;
  display: flex;
  flex-direction: row;
  padding: 10px 20px;

  .rep-data {
    border-radius: 0 0 0 10px;
    position: absolute;
    right: 0;
    top: 100%;
    min-width: 50px;
    min-height: 20px;
    background-color: ${({ theme }) =>
      theme?.palette?.background?.default};
    padding: 5px 10px;
    padding-left: 0;
    font-size: 12px;
    display: flex;
    transform: translateX(calc(100% - 24px));
    transition: transform 0.1s ease-in-out;

    &:hover,
    &.rep-pinned {
      transform: translateX(0);
    }

    &.rep-pinned {
      .rep-data-handle {
        color: ${({ theme }) =>
          theme?.palette?.primary?.main};
      }
    }

    .rep-data-handle {
      display: flex;
      align-items: center;
      cursor: pointer;
      :hover {
        color: ${({ theme }) =>
          theme?.palette?.primary?.dark};
      }
      > * {
        transform: rotate(90deg);
      }
    }

    .rep-data-table {
      tr {
        > td:first-child {
          font-weight: 700;
          padding-right: 5px;
        }
      }
    }
  }

  a {
    text-decoration: none;
  }

  .menu-group-label {
    padding: 8px 16px 4px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    text-align: right;
    list-style: none;
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary};

    &:not(:first-child) {
      margin-top: 4px;
      border-top: 1px solid
        ${({ theme }) =>
          theme?.palette?.text?.secondary}33;
    }
  }

  .menu-item {
    padding: 0;
    text-align: right;
    > button,
    > a {
      padding: 6px 16px;
    }
    > * {
      justify-content: flex-end;
      width: 100%;
      height: 100%;
    }
  }

  .menu-icon-on-avatar {
    background-color: ${({ theme }) =>
      theme?.palette?.background?.default};
    border-radius: 50%;
  }

  .header-btn {
    padding: 15px 16px;
    background-color: transparent;
    border-bottom: 3px solid
      ${({ theme }) =>
        theme?.palette?.text?.secondary};
    &:hover {
      border-color: ${({ theme }) =>
        theme?.palette?.primary?.light};
      color: ${({ theme }) =>
        theme?.palette?.primary?.light};
    }
    &.active {
      color: ${({ theme }) =>
        theme?.palette?.primary?.main};
      border-color: ${({ theme }) =>
        theme?.palette?.primary?.main};
    }
    border-radius: 0;
    color: ${({ theme }) =>
      theme?.palette?.text?.primary};
  }

  .header-mobile-btn {
    text-align: right;
    font-size: 14px;
    color: ${({ theme }) =>
      theme?.palette?.text?.primary};
    background-color: transparent !important;
    &.active {
      color: ${({ theme }) =>
        theme?.palette?.primary?.main};
    }
  }

  .container {
    height: 100%;
    display: flex;
    align-items: center;
    flex-direction: row;
    position: relative;
    .icon {
      max-width: 100%;
      height: 45px;
      margin-right: 20px;
    }
    .tab-main {
      line-height: 60px;
      font-size: 30px;
    }
    .menu-info {
      font-size: 14px;
      margin-left: 30px;
      .call-text {
        > span {
          &:not(:last-child) {
            margin-right: 10px;
          }
        }
      }
    }
    .container-parts {
      display: flex;
      column-gap: 15px;
      align-items: center;
      text-decoration: none;
      .header-buttons {
        //
      }
    }
  }

  .container-right {
    margin-left: auto;
    /*button:not(:last-child) {
      margin-right: 15px;
    }*/
  }

  .burger-menu {
    .MuiButtonBase-root {
      margin: 0 !important;
    }
  }

  ${HEADER_COLLAPSE_MQ} {
    flex-direction: column;

    /* Brand lives in its own block row, so collapsing it cannot disturb the
       controls row below (no flex gaps, no scroll clamping — the header is
       outside #content-scroller). */
    .header-brand-row {
      overflow: hidden;
      max-height: 300px;
      transition: max-height 0.2s ease;
      display: flex;
      justify-content: center;
    }

    /* Sits outside .header-brand-row so it survives the collapse. */
    .header-brand-compact {
      display: flex;
      align-items: center;
      flex: 0 0 auto;

      .icon {
        height: 40px;
        margin: 0 !important;
      }
    }

    /* Condensed: the brand row is gone, so lay the remaining children out
       as one row — compact logo on the left, then the phone block. */
    ${({ $condensed }) =>
      $condensed &&
      `
    /* Two classes to outrank the pc_small container-left column rule. */
    .container.container-left {
        flex-direction: row;
        align-items: center;
        justify-content: flex-start;
        column-gap: 12px;
        width: 100%;

        .menu-info {
          align-self: center;
        }
      }
    `}

    ${({ $condensed }) =>
      $condensed &&
      `
    .header-brand-row {
        max-height: 0;
      }
    `}
    .container {
      flex-direction: column;
      .container-parts {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        .icon {
          margin: 0 !important;
        }
      }
      .menu-info {
        flex-direction: row;
        margin: 0 !important;
        .call-text {
          display: flex;
          flex-direction: column;
          > span {
            margin: 0 !important;
          }
        }
        .mobile-menu {
          margin-left: auto;
        }
      }
    }
  }
`;
