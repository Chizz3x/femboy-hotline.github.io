import styled from 'styled-components';
import React from 'react';
import {
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { toast } from 'react-toastify';
import useAxios from 'axios-hooks';
import { PhotoCamera as PhotoCameraIcon } from '@mui/icons-material';
import { Skeleton } from '@mui/material';
import { API_ROUTES } from '../../routes';
import {
  CSSMediaSize,
  USER_ROLE,
} from '../../const';
import { changeModals } from '../../components/modals/modals';
import buildApiRoute from '../../utils/build-api-route';
import UserInfo from './components/user-info';
import UserCardSection from './components/user-card-section';
import getUserPicture from '../../utils/get-user-picture';
import IconDiscord from '../../components/icons/icon-discord';
import IconTelegram from '../../components/icons/icon-telegram';
import SocialIcon from '../../components/social-icon';
import UserBadges from '../../components/user-badges';
import AdminControls from './components/admin-controls';
import UserPosts from './components/user-posts';
import UserComments from './components/user-comments';
import { UserCard } from '../../components/user-card';
import {
  useDispatch,
  useSelector,
} from '../../store/store';
import { fetchUser } from '../../store/slices/user';
import roleCheck from '../../utils/role-check';
import getUserBanner from '../../utils/get-user-banner';

const User = () => {
  const params = useParams();

  const otherId = params.id;

  const { user: userMe, loading: loadingMe } =
    useSelector((st) => st.user);

  const dispatch = useDispatch();

  const isAdmin = roleCheck(
    USER_ROLE.ADMIN,
    userMe?.role,
  );

  const [
    { data: userData, loading: loadingUser },
    getUser,
  ] = useAxios(
    {
      method: 'GET',
    },
    { manual: true, autoCancel: true },
  );
  const userViewed =
    !otherId ||
    userMe?.username === otherId ||
    userMe?._id === otherId
      ? userMe
      : userData?.data?.user;

  const isMe = userMe?._id === userViewed?._id;

  const onChangePicture = () => {
    window.dispatchEvent(
      changeModals({
        ModalChangePicture: {
          open: true,
        },
      }),
    );
  };

  const onChangeBanner = () => {
    window.dispatchEvent(
      changeModals({
        ModalChangeBanner: {
          open: true,
        },
      }),
    );
  };

  React.useEffect(() => {
    if (otherId) {
      getUser({
        url: buildApiRoute(API_ROUTES.getUser, {
          id: otherId,
        }),
      });
    }
  }, [otherId]);

  // The Discord callback redirects back here with the outcome, because it
  // lands as a full page load and cannot toast from the backend.
  //
  // Guarded by a ref: React StrictMode runs effects twice in development, and
  // a re-render before the query string is cleaned up would fire it again —
  // either shows the toast twice.
  const [searchParams, setSearchParams] =
    useSearchParams();
  const discordHandled = React.useRef(false);
  React.useEffect(() => {
    if (discordHandled.current) return;

    const result = searchParams.get('discord');
    if (!result) return;
    discordHandled.current = true;

    if (result === 'success') {
      toast('Discord connected', {
        type: 'success',
      });
      dispatch(fetchUser());
    } else {
      toast(
        searchParams.get('reason') ||
          'Could not connect Discord',
        { type: 'error' },
      );
    }

    // Drop the params so a refresh does not re-toast.
    const next = new URLSearchParams(
      searchParams,
    );
    next.delete('discord');
    next.delete('reason');
    setSearchParams(next, { replace: true });
  }, []);

  return (
    <UserStyle>
      <div className="banner-container">
        <div className="banner-box">
          {loadingMe || loadingUser ? (
            <Skeleton
              variant="rectangular"
              width="100%"
              height="400px"
            />
          ) : (
            <div
              className="banner"
              style={{
                backgroundImage: `url('${getUserBanner(
                  userViewed,
                )}')`,
              }}
            />
          )}
          {isMe ? (
            <div
              className="editable-overlay"
              onClick={onChangeBanner}
            >
              <PhotoCameraIcon />
              <span>Change</span>
            </div>
          ) : null}
        </div>
        <div className="banner-content-box">
          <div className="profile-box">
            {loadingMe || loadingUser ? (
              <Skeleton
                variant="circular"
                width="128px"
                height="128px"
              />
            ) : (
              <div
                className="profile-picture"
                style={{
                  backgroundImage: `url('${getUserPicture(
                    userViewed,
                  )}')`,
                }}
              />
            )}
            {isMe ? (
              <div
                className="editable-overlay"
                onClick={onChangePicture}
              >
                <PhotoCameraIcon />
                <span>Change</span>
              </div>
            ) : null}
          </div>
          <div className="profile-name-box">
            <div className="profile-name-box-inner">
              <div className="profile-name">
                <UserCard
                  RenderElement={
                    <UsernameTextStyle>
                      {userViewed?.username ||
                        '-'}
                    </UsernameTextStyle>
                  }
                  props={{
                    user: userViewed,
                  }}
                />
                <UserBadges user={userViewed} />
              </div>
              {/* Connected socials: icon only, click copies, hover shows details. */}
              {(userViewed?.discord &&
                !userViewed?.discord?.hidden) ||
              (userViewed?.telegram &&
                !userViewed?.telegram?.hidden) ? (
                <div className="profile-socials">
                  {userViewed?.discord &&
                  !userViewed?.discord?.hidden ? (
                    <SocialIcon
                      platform="Discord"
                      handle={
                        userViewed.discord
                          .username
                      }
                      icon={<IconDiscord />}
                    />
                  ) : null}
                  {userViewed?.telegram &&
                  !userViewed?.telegram
                    ?.hidden ? (
                    <SocialIcon
                      platform="Telegram"
                      handle={
                        userViewed.telegram
                          .username ||
                        userViewed.telegram
                          .first_name
                      }
                      icon={<IconTelegram />}
                      handlePrefix="@"
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      {isAdmin ? (
        <div className="mod-controls">
          <AdminControls user={userViewed} />
        </div>
      ) : null}
      <div className="user-content">
        <UserInfo user={userViewed} isMe={isMe} />
        {isMe ? (
          <UserCardSection isMe={isMe} />
        ) : null}
      </div>
      <div className="user-social-activity">
        <UserPosts
          user={userViewed}
          isMe={isMe}
        />
        <UserComments
          user={userViewed}
          isMe={isMe}
        />
      </div>
    </UserStyle>
  );
};

export default User;

export namespace NUser {
  //
}

const UsernameTextStyle = styled.span`
  &:hover {
    cursor: pointer;
    text-decoration: underline;
  }
`;

const UserStyle = styled.div`
  flex-shrink: 0;
  flex-grow: 1;
  flex-direction: column;
  display: flex;

  .banner-container {
    .banner-box {
      position: relative;
      .banner {
        background-repeat: no-repeat;
        background-size: cover;
        background-position: center;
        width: 100%;
        height: 400px;
      }

      .editable-overlay {
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: ${({ theme }) =>
          theme?.palette?.background?.default}aa;
        transition: opacity 0.2s;
        opacity: 0;
        &:hover {
          opacity: 1;
        }
        > svg {
          width: 48px;
          height: 48px;
        }
      }
    }
    .banner-content-box {
      transform: translateY(-50%);
      padding: 0 50px;
      display: flex;
      pointer-events: none;
      > * {
        pointer-events: all;
      }
      .profile-box {
        position: relative;
        .profile-picture {
          background-repeat: no-repeat;
          background-size: cover;
          background-position: center;
          width: 128px;
          height: 128px;
          border-radius: 50%;
          border: 5px solid
            ${({ theme }) =>
              theme?.palette?.background
                ?.default};
        }
        .editable-overlay {
          --margin: 5px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          position: absolute;
          top: 0;
          left: 0;
          width: calc(100% - var(--margin) * 2);
          height: calc(100% - var(--margin) * 2);
          margin: var(--margin);
          background-color: ${({ theme }) =>
            theme?.palette?.background
              ?.default}aa;
          transition: opacity 0.2s;
          opacity: 0;
          &:hover {
            opacity: 1;
          }
          > svg {
            width: 32px;
            height: 32px;
          }
        }
      }
      .profile-name-box-inner {
        --pad-top: 10px;
        height: calc(50% - var(--pad-top));
        transform: translateY(100%);
        padding-top: var(--pad-top);
        padding-left: 10px;
      }
      .profile-name-box {
        .profile-name {
          font-weight: 600;
          font-size: 24px;
          > *:not(:last-child) {
            margin-right: 10px;
          }
        }
        .profile-socials {
          display: inline-flex;
          align-items: center;
          column-gap: 10px;
          margin-top: 4px;
          font-size: 16px;
          color: ${({ theme }) =>
            theme?.palette?.text?.secondary};
        }
      }
    }
  }

  .user-social-activity {
    display: flex;
    justify-content: space-evenly;
    column-gap: 10px;
  }

  .user-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .user-content,
  .mod-controls,
  .user-social-activity {
    padding: 10px 20px;
  }

  ${CSSMediaSize.phone} {
    .banner-container {
      .banner-content-box {
        padding: 0 10px;
        flex-direction: column;
        align-items: center;
        text-align: center;
        .profile-name-box-inner {
          transform: none;
        }
      }
    }
    .user-social-activity {
      flex-direction: column;
      row-gap: 12px;
      > * {
        box-sizing: border-box;
      }
    }
    .user-content,
    .mod-controls,
    .user-social-activity {
      padding: 10px 10px;
    }
  }
`;
