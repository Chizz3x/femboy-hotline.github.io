import styled from 'styled-components';
import { CSSMediaSize } from '../../const';

export const PageStyle = styled.div`
  flex-shrink: 0;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
  padding: 20px 50px;

  .community-grid {
    display: grid;
    /* Column count is set inline by the page; left align keeps cards in place. */
    justify-items: start;
    gap: 16px;
  }

  .community-empty {
    display: flex;
    justify-content: center;
    padding: 40px 0;
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary};
  }

  .paginator {
    display: flex;
    justify-content: center;
  }

  ${CSSMediaSize.phone_big} {
    padding: 12px;
  }
`;

export const PageHeaderStyle = styled.div`
  h2 {
    margin-bottom: 4px;
  }
  p {
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary};
  }
`;
