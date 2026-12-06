import React from 'react';
import styled from 'styled-components';

/**
 * Rendered instead of the whole site while locked. No header, no footer, no
 * routing — the URL stays exactly where the user was.
 */
export const SiteLocked = ({
  message,
}: NSiteLocked.IProps) => (
  <SiteLockedStyle>
    <div className="box">
      <img
        className="gif"
        src="/lockdown.gif"
        alt=""
      />
      <h1>Site locked</h1>
      <p>
        {message ||
          'This site is temporarily unavailable. Please check back later.'}
      </p>
    </div>
  </SiteLockedStyle>
);

export namespace NSiteLocked {
  export interface IProps {
    message?: string;
  }
}

const SiteLockedStyle = styled.div`
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: ${({ theme }) =>
    theme?.palette?.background?.default ??
    '#111'};
  color: ${({ theme }) =>
    theme?.palette?.text?.primary ?? '#fff'};
  z-index: 9999;

  .box {
    max-width: 520px;
    text-align: center;
  }

  .gif {
    display: block;
    margin: 0 auto 20px;
    width: 180px;
    max-width: 60%;
    height: auto;
    border-radius: 8px;
  }

  h1 {
    margin-bottom: 12px;
  }

  p {
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary ?? '#aaa'};
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
`;
