import React from 'react';
import {
  Button,
  CircularProgress,
  FormControlLabel,
  Skeleton,
  Switch,
  Tooltip,
} from '@mui/material';
import useAxios from 'axios-hooks';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { API_ROUTES } from '../../../routes';
import { getUniqueId } from '../../../scripts/unique-id-manager';
import { Auth } from '../../../utils/auth';
import { useSelector } from '../../../store/store';
import CardItem from '../../../components/user-card-item';
import cardSchema, {
  TAGS_MAX_COUNT,
  TAGS_MAX_LENGTH,
} from './user-card-schema';

const UserCardSection = (
  props: NUserCardSection.IProps,
) => {
  const { isMe = false } = props;

  const { user } = useSelector((st) => st.user);

  const [editMode, setEditMode] =
    React.useState(false);

  const [{ data: cardData, loading, error }] =
    useAxios(
      {
        method: 'GET',
        url: API_ROUTES.cardsMe,
        headers: {
          uniqueId: getUniqueId(),
        },
      },
      { useCache: false, autoCancel: true },
    );

  // Local copy of the card. Mutations store their response here directly so we
  // never need a follow-up GET (which would flash the loading skeleton).
  const [card, setCardState] =
    React.useState<any>(null);

  React.useEffect(() => {
    if (cardData?.data)
      setCardState(cardData.data.card);
  }, [cardData]);

  const [, saveCard] = useAxios(
    {
      method: 'POST',
      url: API_ROUTES.cardsMe,
      headers: {
        uniqueId: getUniqueId(),
      },
    },
    { manual: true, autoCancel: true },
  );

  const [, publishCard] = useAxios(
    {
      method: 'POST',
      url: API_ROUTES.cardsMePublish,
      headers: {
        uniqueId: getUniqueId(),
      },
    },
    { manual: true, autoCancel: true },
  );

  const [, clearCard] = useAxios(
    {
      method: 'POST',
      url: API_ROUTES.cardsMeClear,
      headers: {
        uniqueId: getUniqueId(),
      },
    },
    { manual: true, autoCancel: true },
  );

  // Use the mutation response directly — no refetch needed.
  const applyCardResponse = (resp: any) => {
    const next = resp?.data?.data?.card;
    if (next) setCardState(next);
  };

  const isPublic = !!card?.public;

  // A card with no bio renders as an empty tile in the public listing.
  const canPublish = !!card?.bio?.trim();

  // Draft copy used while editing inside the card itself.
  const [draft, setDraft] =
    React.useState<any>(null);

  const startEdit = () => {
    setDraft({
      bio: card?.bio || '',
      tags: card?.tags || [],
      ...(card || {}),
    });
    setEditMode(true);
  };

  const cancelEdit = () => {
    setDraft(null);
    setEditMode(false);
  };

  const onTogglePublish = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    try {
      const resp = await publishCard({
        data: { public: event.target.checked },
      });
      applyCardResponse(resp);
    } catch {
      toast('Failed to update visibility', {
        type: 'error',
      });
    }
  };

  const [formErrors, setFormErrors] =
    React.useState<{
      bio?: string;
      tags?: string;
    }>({});

  const onSave = async () => {
    try {
      await cardSchema().validate(
        {
          bio: draft?.bio || '',
          tags: draft?.tags || [],
        },
        { abortEarly: false },
      );
      setFormErrors({});
    } catch (err: any) {
      const next: {
        bio?: string;
        tags?: string;
      } = {};
      (err?.inner || []).forEach((e: any) => {
        const key =
          e.path === 'bio' ? 'bio' : 'tags';
        if (!next[key]) next[key] = e.message;
      });
      setFormErrors(next);
      return;
    }

    try {
      const wasPublic = isPublic;
      const resp = await saveCard({
        data: {
          bio: draft?.bio || '',
          tags: draft?.tags || [],
        },
      });
      applyCardResponse(resp);
      // The API unpublishes a card saved without a bio.
      toast(
        wasPublic && !draft?.bio?.trim()
          ? 'Card saved and unpublished'
          : 'Card saved',
        { type: 'success' },
      );
    } catch {
      toast('Failed to save card', {
        type: 'error',
      });
    }
    setDraft(null);
    setEditMode(false);
  };

  const onClear = async () => {
    try {
      const wasPublic = isPublic;
      const resp = await clearCard({ data: {} });
      applyCardResponse(resp);
      setDraft(null);
      // The API unpublishes a cleared card.
      toast(
        wasPublic
          ? 'Card cleared and unpublished'
          : 'Card cleared',
        { type: 'success' },
      );
    } catch {
      toast('Failed to clear card', {
        type: 'error',
      });
    }
  };

  if (!isMe) return null;

  return (
    <UserCardSectionStyle>
      <div className="card-section-header">
        <h3>Public card</h3>
        {loading ? (
          <CircularProgress size={18} />
        ) : error ? null : (
          <Tooltip
            title={
              canPublish
                ? ''
                : 'Add a bio before publishing your card'
            }
            arrow
          >
            {/* Disabled controls swallow hover, so the span captures it. */}
            <span className="publish-switch-slot">
              <FormControlLabel
                className="publish-switch"
                labelPlacement="start"
                label={
                  isPublic
                    ? 'Published'
                    : 'Hidden'
                }
                control={
                  <Switch
                    checked={isPublic}
                    onChange={onTogglePublish}
                    disabled={
                      !canPublish && !isPublic
                    }
                  />
                }
              />
            </span>
          </Tooltip>
        )}
      </div>

      {loading ? (
        <Skeleton
          variant="rectangular"
          height={120}
        />
      ) : (
        <>
          {/* The card IS the editor: same layout in both modes. */}
          <div className="card-item-slot">
            <CardItem
              clickable={false}
              editable={editMode}
              card={{
                ...((editMode ? draft : card) ||
                  {}),
                user,
              }}
              onChange={(next) => setDraft(next)}
              onSave={onSave}
              onCancel={cancelEdit}
              maxTags={TAGS_MAX_COUNT}
              maxTagLength={TAGS_MAX_LENGTH}
              bioError={formErrors.bio}
              tagsError={formErrors.tags}
            />
          </div>

          {!editMode ? (
            <div className="card-buttons">
              <Button onClick={onClear}>
                Clear
              </Button>
              <Button onClick={startEdit}>
                Edit
              </Button>
            </div>
          ) : null}
        </>
      )}
    </UserCardSectionStyle>
  );
};

export default UserCardSection;

export namespace NUserCardSection {
  export interface IProps {
    isMe?: boolean;
  }
}

const UserCardSectionStyle = styled.div`
  background-color: ${({ theme }) =>
    theme?.palette?.background_2?.default};
  border-radius: 10px;
  padding: 20px 30px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  .card-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 3px;

    > h3 {
      margin-bottom: 0;
    }

    .publish-switch-slot {
      margin-left: auto;
    }

    .publish-switch {
      gap: 8px;
    }
  }

  .card-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .card-item-slot {
    width: 100%;
    min-width: 300px;
    max-width: 500px;
  }

  .card-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }

  .card-preview {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .preview-bio {
      white-space: pre-wrap;
      word-break: break-word;
    }

    .preview-empty,
    .preview-row {
      color: ${({ theme }) =>
        theme?.palette?.text?.secondary};
    }
  }
`;
