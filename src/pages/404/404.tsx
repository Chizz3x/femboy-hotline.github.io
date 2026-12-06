import styled from 'styled-components';
import React from 'react';
import { Link } from 'react-router-dom';
import { CSSMediaSize } from '../../const';
import { ROUTES } from '../../routes';

const P404 = () => {
  return (
    <P404Style id="P404">
      <div className="box">
        <div className="code">404</div>
        <p className="message">
          This page does not exist.
        </p>
        <nav className="links">
          <Link to={ROUTES.home} className="link">
            Home
          </Link>
          <Link
            to={ROUTES.login}
            className="link"
          >
            Log in
          </Link>
          <Link
            to={ROUTES.register}
            className="link"
          >
            Register
          </Link>
        </nav>
      </div>
    </P404Style>
  );
};

export default P404;

const P404Style = styled.div`
  flex-shrink: 0;
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
  text-align: center;

  .box {
    max-width: 520px;
  }

  .code {
    font-size: clamp(96px, 22vw, 200px);
    font-weight: 800;
    line-height: 1;
    letter-spacing: -0.04em;
    color: ${({ theme }) =>
      theme?.palette?.primary?.main};
  }

  .message {
    margin: 16px 0 32px;
    font-size: 18px;
    color: ${({ theme }) =>
      theme?.palette?.placeholder?.primary};
  }

  .links {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px 28px;

    .link {
      font-size: 16px;
    }
  }

  ${CSSMediaSize.phone} {
    .message {
      font-size: 16px;
    }
  }
`;
