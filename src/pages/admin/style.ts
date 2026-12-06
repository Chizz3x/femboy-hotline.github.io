import styled from 'styled-components';
import { CSSMediaSize } from '../../const';

/** Sidebar + content shell shared by every admin tab. */
export const AdminShellStyle = styled.div`
  display: flex;
  flex-grow: 1;
  min-height: 0;
  align-items: stretch;
  gap: 24px;
  padding: 24px 50px;

  /* Below tablet the sidebar would eat most of the width, so the nav moves
     above the content and scrolls sideways instead of taking a column. */
  ${CSSMediaSize.tablet} {
    flex-direction: column;
    gap: 16px;
    padding: 16px;

    /* MUI's .MuiList-root sets column; this needs to beat it. */
    .admin-nav.MuiList-root {
      flex: 0 0 auto;
      width: 100%;
      flex-direction: row;
      align-self: stretch;
      overflow-x: auto;
      border-right: none;
      border-bottom: 1px solid
        ${({ theme }) =>
          theme?.palette?.divider ?? '#333'};
      padding-right: 0;
      padding-bottom: 8px;
    }

    .admin-nav .MuiListItemButton-root {
      width: auto;
      flex: 0 0 auto;
      border-radius: 6px;
      white-space: nowrap;
    }
  }

  .admin-nav {
    flex: 0 0 200px;
    display: flex;
    flex-direction: column;
    /* Without this the items stretch to fill the column's height. */
    justify-content: flex-start;
    align-self: flex-start;
    gap: 4px;
    border-right: 1px solid
      ${({ theme }) =>
        theme?.palette?.divider ?? '#333'};
    padding-right: 16px;
  }

  /* Keep each tab its natural height instead of splitting the sidebar. */
  .admin-nav .MuiListItemButton-root {
    flex: 0 0 auto;
  }

  .admin-content {
    flex: 1 1 auto;
    min-width: 0;
  }

  section {
    max-width: 640px;

    & + section {
      margin-top: 28px;
    }
  }

  h2 {
    margin-bottom: 16px;
  }

  h3 {
    margin-bottom: 8px;
  }

  p {
    margin-bottom: 12px;
  }

  .actions {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }

  .placeholder {
    opacity: 0.6;
  }
`;
