import React from 'react';
import {
  Avatar,
  Button,
  TextField,
  Tooltip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import buildRoute from '../../utils/build-route';
import getUserPicture from '../../utils/get-user-picture';
import { ROUTES } from '../../routes';
import IconDiscord from '../icons/icon-discord';
import IconTelegram from '../icons/icon-telegram';
import UserBadges from '../user-badges';
import { CopyButton } from '../copy-button';
import InputTags from '../inputs/input-tags';
import PopoverBase from '../popover-base';

const CardItem = ({
  card,
  clickable = true,
  editable = false,
  onChange,
  onSave,
  onCancel,
  maxTags,
  maxTagLength,
  bioError,
  tagsError,
}: NCardItem.IProps) => {
  const navigate = useNavigate();
  const author = card?.user;

  // Discord is the verified connection on the user doc, not card data.
  // Respect the user's `hidden` flag.
  const discord =
    author?.discord && !author?.discord?.hidden
      ? author?.discord?.username || null
      : null;

  const telegram =
    author?.telegram && !author?.telegram?.hidden
      ? author?.telegram?.username ||
        author?.telegram?.first_name ||
        null
      : null;

  // Detect whether the clamped bio actually overflows, so "Read more" only
  // appears when there is hidden content.
  const bioRef =
    React.useRef<HTMLParagraphElement>(null);
  const [bioOverflows, setBioOverflows] =
    React.useState(false);
  const [bioAnchor, setBioAnchor] =
    React.useState<HTMLElement | null>(null);

  React.useEffect(() => {
    const el = bioRef.current;
    if (!el) {
      setBioOverflows(false);
      return;
    }
    setBioOverflows(
      el.scrollHeight > el.clientHeight + 1,
    );
  }, [card?.bio, editable]);

  const openProfile = () => {
    if (clickable && author?._id)
      navigate(
        buildRoute(ROUTES.userId, {
          id: author._id,
        }),
      );
  };

  return (
    <CardStyle $clickable={clickable}>
      <div
        className="card-head"
        onClick={openProfile}
      >
        <Avatar
          sx={{ width: 36, height: 36 }}
          src={getUserPicture(author)}
          alt={author?.username}
        />
        <span className="card-name">
          {author?.username}
        </span>
        <UserBadges user={author} />
      </div>

      {editable ? (
        <TextField
          className="card-bio-input"
          multiline
          minRows={2}
          maxRows={6}
          size="small"
          fullWidth
          placeholder="Add a bio…"
          error={!!bioError}
          helperText={bioError}
          value={card?.bio || ''}
          onChange={(e) =>
            onChange?.({
              ...card,
              bio: e.target.value,
            })
          }
        />
      ) : card?.bio ? (
        <>
          <p className="card-bio" ref={bioRef}>
            {card.bio}
          </p>
          {bioOverflows ? (
            <button
              type="button"
              className="card-bio-more"
              onClick={(e) => {
                e.stopPropagation();
                setBioAnchor(e.currentTarget);
              }}
            >
              Read more
            </button>
          ) : null}
          <CardBioPopover
            maxWidth={300}
            open={!!bioAnchor}
            anchorEl={bioAnchor}
            onClose={() => setBioAnchor(null)}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'center',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'center',
            }}
          >
            <div className="card-bio-popup">
              {card.bio}
            </div>
          </CardBioPopover>
        </>
      ) : null}

      <div className="card-socials">
        {discord ? (
          <div className="card-social">
            <Tooltip
              title="Discord"
              placement="top"
              arrow
            >
              <span className="card-social-icon">
                <IconDiscord />
              </span>
            </Tooltip>
            <span className="card-social-handle">
              {discord}
            </span>
            <CopyButton data={discord} />
          </div>
        ) : null}
        {telegram ? (
          <div className="card-social">
            <Tooltip
              title="Telegram"
              placement="top"
              arrow
            >
              <span className="card-social-icon">
                <IconTelegram />
              </span>
            </Tooltip>
            <span className="card-social-handle">
              @{telegram}
            </span>
            <CopyButton data={`@${telegram}`} />
          </div>
        ) : null}
      </div>

      {editable ? (
        <InputTags
          props={{
            label: 'Tags',
            value: card?.tags || [],
            onChange: (tags) =>
              onChange?.({ ...card, tags }),
            maxTags,
            maxTagLength,
            // Letters/digits only, and not a bare run of digits
            // long enough to be a phone number.
            pattern: /^(?!\d{7,}$)[a-zA-Z0-9]+$/,
            error: !!tagsError,
            helperText: tagsError,
          }}
        />
      ) : card?.tags?.length ? (
        <div className="card-tags">
          {card.tags.map(
            (tag: string, i: number) => (
              <span className="card-tag" key={i}>
                {tag}
              </span>
            ),
          )}
        </div>
      ) : null}

      {editable ? (
        <div className="card-edit-buttons">
          <Button size="small" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="small" onClick={onSave}>
            Save
          </Button>
        </div>
      ) : null}
    </CardStyle>
  );
};

export default CardItem;

export namespace NCardItem {
  export interface IProps {
    card: any;
    clickable?: boolean;
    /** Render bio / tags as editable inputs inside the card. */
    editable?: boolean;
    /** Fired with the updated card object on every field change. */
    onChange?: (card: any) => void;
    /** Fired when the user confirms edits. */
    onSave?: () => void;
    /** Fired when the user discards edits. */
    onCancel?: () => void;
    maxTags?: number;
    maxTagLength?: number;
    bioError?: string;
    tagsError?: string;
  }
}

const CardBioPopover = styled(PopoverBase)`
  .MuiPopover-paper {
    .card-bio-popup {
      padding: 12px;
      max-height: 320px;
      overflow-y: auto;
      white-space: pre-wrap;
      word-break: break-word;
      line-height: 1.4;
      font-size: 14px;
    }
  }
`;

const CardStyle = styled.div<{
  $clickable: boolean;
}>`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 10px;
  background-color: ${({ theme }) =>
    theme?.palette?.background_2?.default};
  /* Fills its grid cell, capped at the max card width. */
  width: 100%;
  max-width: 500px;
  box-sizing: border-box;
  overflow: hidden;

  .card-head {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: ${({ $clickable }) =>
      $clickable ? 'pointer' : 'default'};

    .card-name {
      font-weight: 600;
      color: ${({ theme }) =>
        theme?.palette?.text?.primary};
    }

    /* Underline only the name itself, not badges sitting beside it. */
    .card-name:hover {
      text-decoration: underline;
    }
  }

  .card-bio {
    white-space: pre-wrap;
    word-break: break-word;
    line-height: 1.4;
    /* Clamp to 4 lines; overflow is cut with an ellipsis. */
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .card-bio-more {
    align-self: flex-start;
    background: none;
    border: none;
    padding: 0;
    font-size: 13px;
    cursor: pointer;
    color: ${({ theme }) =>
      theme?.palette?.primary?.main};

    &:hover {
      text-decoration: underline;
    }
  }

  .card-socials {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .card-social {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: ${({ theme }) =>
      theme?.palette?.text?.secondary};
    min-width: 0;
  }

  .card-social-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
  }

  .card-social-handle {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  .card-social .copy-button {
    flex: 0 0 auto;
  }

  .card-edit-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
  }

  .card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;

    .card-tag {
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 20px;
      background-color: ${({ theme }) =>
        theme?.palette?.background?.default};
      color: ${({ theme }) =>
        theme?.palette?.primary?.light};
    }
  }
`;
