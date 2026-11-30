import styled from 'styled-components';
import React from 'react';
import { Button } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import {
  Guide,
  NGuide,
} from '../../components/guide';
import { CSSMediaSize } from '../../const';
import { JALeaderboard } from '../../components/juicyads/leaderbaord';
import ForumPosts from './components/forum-posts';
import { ROUTES } from '../../routes';
import classes from '../../utils/classes';

const guidePath: NGuide.IGuidePathItem[] = [
  {
    name: 'Home',
    route: ROUTES.home,
  },
  {
    name: 'Forum',
    route: ROUTES.forum,
  },
];

const Forum = () => {
  const [, setSearchParams] = useSearchParams();

  const clearParams = () => {
    setSearchParams({});
  };

  return (
    <ForumStyle>
      <JALeaderboard
        id={1097812}
        idMobile={1097813}
      />
      <Guide path={guidePath} />
      <div className="forum-tabs">
        <Button
          className={classes('active')}
          onClick={clearParams}
        >
          Posts
        </Button>
      </div>
      <ForumPosts />
      <JALeaderboard
        id={1097814}
        idMobile={1097815}
      />
    </ForumStyle>
  );
};

export default Forum;

export namespace NForum {}

const ForumStyle = styled.div`
  flex-shrink: 0;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 20px 50px;
  box-sizing: border-box;
  width: 100%;

  > * {
    min-width: 0;
  }

  .forum-tabs {
    padding: 10px;
    background-color: ${({ theme }) =>
      theme?.palette?.background_2?.default};
    border-radius: 10px;
    margin-bottom: 6px;
    display: flex;
    background-color: transparent;
    > * {
      border-radius: 0;
      padding: 12px 24px;
      color: ${({ theme }) =>
        theme?.palette?.text?.primary};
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
    }
  }

  ${CSSMediaSize.phone_big} {
    padding: 12px;
  }
`;
