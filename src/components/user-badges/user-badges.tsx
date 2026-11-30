import React from 'react';
import { Tooltip } from '@mui/material';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import styled from 'styled-components';
import IconFemboyhotline from '../icons/icon-femboyhotline';
import { USER_ROLE } from '../../const';

const DEFAULT_SIZE = 16;
// Badges are decorative and should not read as part of the (pink) username.
const DEFAULT_COLOR = 'text';

/**
 * Renders a user's badges inline.
 *
 * Single source of truth for badge rendering — pass any user object that has
 * `role` and/or `first` and the relevant badges are shown. Add new badges here.
 */
const UserBadges = (
  props: NUserBadges.IProps,
) => {
  const {
    user,
    className,
    size = DEFAULT_SIZE,
    color = DEFAULT_COLOR,
  } = props;

  if (!user) return null;

  // Badges are decorative: never let a click fall through to a parent link
  // or button (e.g. the card head that opens the profile).
  const stop = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  };

  const badges: JSX.Element[] = [];

  if (user.role === USER_ROLE.OWNER) {
    badges.push(
      <Tooltip
        key="owner"
        placement="top"
        arrow
        title="Owner"
      >
        <span
          className="user-badge"
          onClick={stop}
        >
          <IconFemboyhotline />
        </span>
      </Tooltip>,
    );
  }

  if (user.first) {
    badges.push(
      <Tooltip
        key="first"
        placement="top"
        arrow
        title="First member"
      >
        <span
          className="user-badge"
          onClick={stop}
        >
          {/* Placeholder — swap for a dedicated badge icon later. */}
          <WorkspacePremiumIcon
            fontSize="inherit"
            style={{
              width: size,
              height: size,
            }}
          />
        </span>
      </Tooltip>,
    );
  }

  if (!badges.length) return null;

  return (
    <UserBadgesStyle
      className={className}
      $size={size}
      $color={color}
    >
      {badges}
    </UserBadgesStyle>
  );
};

export default UserBadges;

export namespace NUserBadges {
  export interface IProps {
    user: any;
    className?: string;
    /** Icon size in px (applies to every badge). Default 16. */
    size?: number;
    /** Theme palette key for the badge colour. Default 'text'. */
    color?: string;
  }
}

const UserBadgesStyle = styled.span<{
  $size: number;
  $color: string;
}>`
  display: inline-flex;
  align-items: center;
  gap: 4px;

  .user-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    font-size: ${({ $size }) => $size}px;
    color: ${({ theme, $color }) =>
      (theme?.palette as any)?.[$color]?.main ||
      (theme?.palette as any)?.[$color]
        ?.primary ||
      theme?.palette?.text?.secondary};

    /* Both icon kinds share one size. */
    [class^='icon-'] {
      font-size: ${({ $size }) => $size}px;
      line-height: 1;
    }

    svg {
      width: ${({ $size }) => $size}px;
      height: ${({ $size }) => $size}px;
    }
  }
`;
