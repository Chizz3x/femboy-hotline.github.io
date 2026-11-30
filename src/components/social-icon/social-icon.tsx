import React from 'react';
import styled from 'styled-components';
import { CopyButton } from '../copy-button';

/**
 * Compact connected-social indicator shown beside the username.
 *
 * Thin wrapper over CopyButton: same copy behaviour and tooltip handling, with
 * the tooltip title reading "<Platform>: <handle>" and only the platform icon
 * rendered.
 */
const SocialIcon = (
  props: NSocialIcon.IProps,
) => {
  const {
    platform,
    handle,
    icon,
    handlePrefix = '',
  } = props;

  if (!handle) return null;

  const displayHandle = `${handlePrefix}${handle}`;

  return (
    <SocialIconStyle className="social-icon">
      <CopyButton
        data={displayHandle}
        icon={icon}
        tooltipProps={{
          title: `${platform}: ${displayHandle}`,
          placement: 'top',
        }}
      />
    </SocialIconStyle>
  );
};

export default SocialIcon;

export namespace NSocialIcon {
  export interface IProps {
    platform: string;
    handle?: string | null;
    icon: JSX.Element;
    /** Prefix used in the copied value / tooltip, e.g. '@' for Telegram. */
    handlePrefix?: string;
  }
}

const SocialIconStyle = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  line-height: 1;

  .copy-icon-btn {
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary} !important;

    /* Font-based glyphs (Discord, etc.). */
    [class^='icon-'] {
      font-size: 16px;
    }

    /* Inline SVG icons (Telegram) size from the svg element. */
    svg {
      width: 16px;
      height: 16px;
    }

    &:hover {
      color: ${({ theme }) =>
        theme?.palette?.primary?.main} !important;
    }
  }
`;
