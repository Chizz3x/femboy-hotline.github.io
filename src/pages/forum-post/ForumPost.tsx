import useAxios from 'axios-hooks';
import React from 'react';
import {
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import styled from 'styled-components';
import {
  Avatar,
  Button,
  Checkbox,
  FormControlLabel,
  Skeleton,
  TextField,
  Tooltip,
} from '@mui/material';
import axios from 'axios';
import { StatusCodes } from 'http-status-codes';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import {
  ArrowDropDown as ArrowDropDownIcon,
  ArrowDropUp as ArrowDropUpIcon,
} from '@mui/icons-material';
import dayjs from '../../utils/dayjs';
import { API_ROUTES, ROUTES } from '../../routes';
import buildApiRoute from '../../utils/build-api-route';
import { getUniqueId } from '../../scripts/unique-id-manager';
import { Auth } from '../../utils/auth';
import { InputMarkdown } from '../../components/inputs/markdown';
import { Markdown } from '../../markdown/render';
import buildRoute from '../../utils/build-route';
import { Paginator } from '../../components/paginator';
import {
  CommentsContainer,
  NCommentContainer,
} from './components/comments-container';
import { changeModals } from '../../components/modals/modals';
import yupValidationResolver from '../../utils/yupValidationResolver';
import schemaPostEdit from './schema-post-edit';
import { EditedTag } from '../../components/tags/edited-tag';
import { InfoHover } from '../../components/info-hover';
import schemaPostComment from './schema-post-comment';
import { AnonymousTag } from '../../components/tags/anonymous-tag';
import { DeletedTag } from '../../components/tags/deleted-tag';
import { YouTag } from '../../components/tags/you-tag';
import {
  Guide,
  NGuide,
} from '../../components/guide';
import classes from '../../utils/classes';
import {
  CSSMediaSize,
  USER_ROLE,
} from '../../const';
import getUserPicture from '../../utils/get-user-picture';
import IconDiscord from '../../components/icons/icon-discord';
import { CopyButton } from '../../components/copy-button';
import IconFemboyhotline from '../../components/icons/icon-femboyhotline';
import { UserCard } from '../../components/user-card';
import {
  useDispatch,
  useSelector,
} from '../../store/store';
import { NOTIF_TYPES } from '../../utils/notif-types';
import { fetchNotifSubs } from '../../store/slices/notif-subs';
import roleCheck from '../../utils/role-check';

const getGuidePath = (
  forumId: string,
): NGuide.IGuidePathItem[] => {
  return [
    {
      name: 'Home',
      route: ROUTES.home,
    },
    {
      name: 'Forum',
      route: ROUTES.forum,
    },
    {
      name: 'Post',
      route: buildRoute(ROUTES.forumPost, {
        post_id: forumId,
      }),
    },
  ];
};

export const perPage = 10;

const ForumPost = () => {
  const params = useParams();
  const dispatch = useDispatch();

  const { user, loading: loadingUser } =
    useSelector((st) => st.user);
  const { subs: notifSubs } = useSelector(
    (st) => st.notifSubs,
  );

  const isAdmin = roleCheck(
    USER_ROLE.ADMIN,
    user?.role,
  );

  const forumId = params.post_id;

  const notifSub = notifSubs?.find(
    (f: any) =>
      f.type === NOTIF_TYPES.NEW_POST_COMMENT &&
      f.params.post_id === forumId,
  );

  const navigate = useNavigate();
  const [searchParams, setSearchParams] =
    useSearchParams();
  const [editingPost, setEditingPost] =
    React.useState(false);
  const [guidePath] = React.useState(
    getGuidePath(forumId || ''),
  );

  const [commentMap, setCommentMap] =
    React.useState<
      Record<
        string,
        NCommentContainer.ICommentMapItem
      >
    >({});

  const [
    {
      data: forumData,
      loading: forumDataLoading,
    },
    fetchPost,
  ] = useAxios(
    {
      method: 'GET',
      url: buildApiRoute(API_ROUTES.forumPost, {
        post_id: forumId,
      }),
      headers: {
        uniqueId: getUniqueId(),
      },
      params: {
        withAuthor: true,
      },
    },
    { autoCancel: true },
  );

  const [
    {
      data: forumCommentData,
      loading: forumCommentDataLoading,
    },
    getComments,
  ] = useAxios(
    {
      method: 'GET',
      url: buildApiRoute(
        API_ROUTES.forumComments,
        {
          post_id: forumId,
        },
      ),
      headers: {
        uniqueId: getUniqueId(),
      },
    },
    { manual: true, autoCancel: true },
  );

  const [
    {
      data: votePostData,
      loading: votePostLoading,
    },
    votePost,
  ] = useAxios(
    {
      method: 'POST',
      url: buildApiRoute(API_ROUTES.forumVote, {
        post_id: forumId,
      }),
      headers: {
        uniqueId: getUniqueId(),
      },
    },
    { manual: true, autoCancel: true },
  );

  const forum = forumData?.data?.post;
  const comments: any[] =
    forumCommentData?.data?.comments || [];
  const siblingComments =
    forumCommentData?.data?.siblings || 0;

  const onPageChange = (page: number) => {
    if (page === 1) searchParams.delete('page');
    else
      searchParams.set('page', page.toString());
    setSearchParams(searchParams);
  };

  const {
    register: registerPostComment,
    handleSubmit: handleSubmitPostComment,
    formState: {
      isSubmitting: isFormSubmittingPostComment,
      errors: formErrorsPostComment,
    },
    setValue: setValuePostComment,
    watch: watchPostComment,
    reset: resetFormPostComment,
  } = useForm<NForumPost.IFormPostComment>({
    resolver: yupValidationResolver(
      schemaPostComment(),
    ),
  });

  const onSubmitPostComment =
    handleSubmitPostComment(async (values) => {
      await axios.post(
        buildApiRoute(
          API_ROUTES.forumCommentNew,
          {
            post_id: forumId,
          },
        ),
        {
          content: values.content,
          anonymous: values.anonymous,
        },
        {
          headers: {
            uniqueId: getUniqueId(),
          },
        },
      );

      resetFormPostComment();

      fetchComments();
    });

  const fetchComments = () => {
    getComments({
      params: {
        withAuthor: true,
        offset:
          (Number(searchParams.get('page') || 1) -
            1) *
          perPage,
        limit: perPage,
      },
    });
  };

  const fetchReplies = async (
    props: NForumPost.IFetchProps,
  ) => {
    const {
      id,
      open,
      refetch = false,
      limit = perPage,
      offset = 0,
      append = false,
      replace = false,
    } = props || {};

    const res = await axios.get(
      buildApiRoute(API_ROUTES.forumComments, {
        post_id: forumId,
      }),
      {
        headers: {
          uniqueId: getUniqueId(),
        },
        params: {
          withAuthor: true,
          offset,
          limit,
          parentId: id,
        },
      },
    );
    if (res.status === StatusCodes.OK) {
      setCommentMap((cm) => ({
        ...cm,
        [id]: {
          open:
            typeof open === 'boolean'
              ? open
              : cm[id]?.open,
          comments: append
            ? [
                ...(cm[id]?.comments || []),
                ...(res.data?.data?.comments ||
                  []),
              ]
            : replace
            ? [
                ...(cm[id]?.comments.slice(
                  0,
                  offset,
                ) || []),
                ...(res.data?.data?.comments ||
                  []),
                ...(cm[id]?.comments.slice(
                  offset + limit,
                ) || []),
              ]
            : res.data?.data?.comments,
        },
      }));

      if (refetch) {
        fetchComments();
      }
    }
  };

  const expandReplies = async (id: string) => {
    if (!commentMap[id]) {
      fetchReplies({ id, open: true });
    } else {
      setCommentMap((cm) => ({
        ...cm,
        [id]: {
          ...cm[id],
          open: true,
        },
      }));
    }
  };

  const collapseReplies = (id: string) => {
    setCommentMap((cm) => ({
      ...cm,
      [id]: {
        ...cm[id],
        open: false,
      },
    }));
  };

  const deleteComment = (
    id: string,
    parentId?: string,
    index?: number,
  ) => {
    window.dispatchEvent(
      changeModals({
        ModalDeletePostComment: {
          open: true,
          forum,
          commentId: id,
          parentId,
          index,
          refetchComments: fetchComments,
          refetchReplies: fetchReplies,
        },
      }),
    );
  };

  const deletePost = async () => {
    window.dispatchEvent(
      changeModals({
        ModalDeletePost: {
          open: true,
          goTo: ROUTES.forum,
          forum,
        },
      }),
    );
  };

  const deletePostAdmin = async () => {
    window.dispatchEvent(
      changeModals({
        ModalDeletePostAdmin: {
          open: true,
          goTo: ROUTES.forum,
          forum,
        },
      }),
    );
  };

  const {
    register: registerPostEdit,
    handleSubmit: handleSubmitPostEdit,
    formState: {
      isSubmitting: isFormSubmittingPostEdit,
      errors: formErrorsPostEdit,
    },
    setValue: setValuePostEdit,
    watch: watchPostEdit,
    reset: resetFormPostEdit,
  } = useForm<NForumPost.IFormPostEdit>({
    resolver: yupValidationResolver(
      schemaPostEdit(),
    ),
  });

  const onSubmitPostEdit = handleSubmitPostEdit(
    async (values) => {
      const res = await axios.post(
        buildApiRoute(API_ROUTES.forumEdit, {
          post_id: forum?._id,
        }),
        {
          title: values.title,
          content: values.content,
        },
        {
          headers: {
            uniqueId: getUniqueId(),
          },
        },
      );

      if (res?.data?.data?.success) {
        fetchPost();

        toast('Post edited', {
          type: 'success',
        });
      } else {
        toast('Failed to edit post', {
          type: 'error',
        });
      }

      endPostEdit();
    },
  );

  const startPostEdit = () => {
    setEditingPost(true);
    resetFormPostEdit({
      title: forum?.title,
      content: forum?.content,
    });
  };

  const endPostEdit = () => {
    setEditingPost(false);
  };

  const votePostHandler = async (
    vote: number,
  ) => {
    if (user) {
      await votePost({
        data: {
          vote,
        },
      });
      fetchPost();
    }
  };

  const subUnsubPost = async () => {
    try {
      if (!notifSub) {
        await axios.post(
          buildApiRoute(API_ROUTES.notifSub),
          {
            type: NOTIF_TYPES.NEW_POST_COMMENT,
            params: {
              post_id: forumId,
            },
          },
          {
            headers: {
              uniqueId: getUniqueId(),
            },
          },
        );
      } else {
        await axios.post(
          buildApiRoute(API_ROUTES.notifUnsub),
          {
            type: NOTIF_TYPES.NEW_POST_COMMENT,
            params: {
              post_id: forumId,
            },
          },
          {
            headers: {
              uniqueId: getUniqueId(),
            },
          },
        );
      }
      dispatch(fetchNotifSubs());
    } catch (err) {
      console.error(err);
    }
  };

  React.useEffect(() => {
    fetchComments();
  }, [searchParams]);

  return (
    <ForumPostStyle>
      <Guide path={guidePath} />
      <div className="post-container">
        <div className="post-author-container">
          <div className="post-author-left">
            {forum?.anonymous ||
            forum?.author_is_deleted ? (
              <Avatar
                alt={
                  forum?.anonymous
                    ? 'Anonymous'
                    : 'Deleted'
                }
                src="/img/pictures/1.png"
              />
            ) : (
              <UserCard
                RenderElement={
                  <Avatar
                    alt={forum?.author?.username}
                    src={getUserPicture(
                      forum?.author,
                    )}
                  />
                }
                props={{
                  user: forum?.author,
                }}
              />
            )}
          </div>
          <div className="post-author-right">
            <div className="post-author-right-top">
              {forum?.anonymous ? (
                <span>
                  <AnonymousTag />
                </span>
              ) : forum?.author_is_deleted ? (
                <span>
                  <DeletedTag />
                </span>
              ) : (
                <UserCard
                  RenderElement={
                    <span className="post-author-username">
                      {forum?.author?.username}
                    </span>
                  }
                  props={{
                    user: forum?.author,
                  }}
                />
              )}
              {forum?.author?.role ===
              USER_ROLE.OWNER ? (
                <Tooltip
                  placement="top"
                  arrow
                  title="Owner"
                >
                  <span>
                    <IconFemboyhotline />
                  </span>
                </Tooltip>
              ) : null}
              {user &&
              forum?.author_id === user?._id ? (
                <YouTag />
              ) : null}
              {forum?.author?.discord ? (
                <span className="author-discord">
                  <IconDiscord />
                  {
                    forum?.author?.discord
                      ?.username
                  }
                  <CopyButton
                    data={
                      forum?.author?.discord
                        ?.username
                    }
                  />
                </span>
              ) : null}
            </div>
            <div className="post-author-right-bottom">
              {/*  */}
            </div>
          </div>
        </div>
        <form onSubmit={onSubmitPostEdit}>
          <div className="post-title">
            {editingPost ? (
              <TextField
                label="Title"
                size="small"
                required
                error={!!formErrorsPostEdit.title}
                helperText={
                  formErrorsPostEdit.title
                    ?.message
                }
                inputProps={{
                  ...registerPostEdit('title'),
                }}
              />
            ) : (
              <>
                {forum?.updated_at ? (
                  <EditedTag
                    tooltip={dayjs(
                      forum?.updated_at,
                    ).format('YYYY-MM-DD HH:mm')}
                  />
                ) : null}
                <h2>{forum?.title}</h2>
              </>
            )}
          </div>
          <div className="post-content">
            {editingPost ? (
              <InputMarkdown
                autosize
                minLines={5}
                maxLines={10}
                value={
                  watchPostEdit('content') || ''
                }
                onChange={(v) =>
                  setValuePostEdit('content', v)
                }
                error={
                  formErrorsPostEdit?.content
                    ?.message
                }
              />
            ) : (
              <Markdown
                editor={false}
                content={forum?.content || ''}
              />
            )}
          </div>
          {editingPost ? (
            <div className="post-edit-buttons">
              <Button
                disabled={
                  isFormSubmittingPostEdit
                }
                onClick={endPostEdit}
              >
                Cancel
              </Button>
              <Button
                disabled={
                  isFormSubmittingPostEdit
                }
                type="submit"
              >
                Save
              </Button>
            </div>
          ) : null}
        </form>
        {!loadingUser && user ? (
          <div className="post-user-options">
            <div className="vote-box">
              <Button
                className={classes(
                  'vote-up-btn',
                  forum?.voted_for === 1
                    ? 'vote-voted'
                    : '',
                )}
                size="small"
                endIcon={<ArrowDropUpIcon />}
                onClick={() =>
                  forum?.voted_for === 1
                    ? votePostHandler(0)
                    : votePostHandler(1)
                }
                disabled={votePostLoading}
              >
                {forum?.votes?.up || 0}
              </Button>
              <Button
                className={classes(
                  'vote-down-btn',
                  forum?.voted_for === -1
                    ? 'vote-voted'
                    : '',
                )}
                size="small"
                endIcon={<ArrowDropDownIcon />}
                onClick={() =>
                  forum?.voted_for === -1
                    ? votePostHandler(0)
                    : votePostHandler(-1)
                }
                disabled={votePostLoading}
              >
                {forum?.votes?.down || 0}
              </Button>
            </div>
          </div>
        ) : null}
        {user &&
        user?._id === forum?.author_id &&
        !editingPost ? (
          <div className="post-manager">
            <Button
              size="small"
              onClick={startPostEdit}
            >
              Edit
            </Button>
            <Button
              size="small"
              onClick={deletePost}
            >
              Delete
            </Button>
          </div>
        ) : null}
        {isAdmin ? (
          <div className="post-manager-admin">
            <div className="post-manager-admin-header">
              <h4>Admin controls</h4>
            </div>
            <div className="post-manager-admin-actions">
              <Button
                size="small"
                onClick={deletePostAdmin}
              >
                Delete
              </Button>
            </div>
          </div>
        ) : null}
        <div className="post-options">
          {user ? (
            <FormControlLabel
              label="Subscribe to this post"
              control={
                <Checkbox
                  checked={!!notifSub}
                  onChange={subUnsubPost}
                />
              }
            />
          ) : null}
        </div>
        {!loadingUser && user ? (
          <div className="post-comment-new">
            <div className="comment-new-left">
              {loadingUser ? (
                <Skeleton
                  variant="circular"
                  width={40}
                  height={40}
                />
              ) : (
                <Avatar
                  alt={user.username}
                  src={getUserPicture(user)}
                />
              )}
            </div>
            <div className="comment-new-right">
              <div className="comment-new-right-inner">
                <div className="comment-new-author">
                  <span>{user?.username}</span>
                  {forum?.author?.role ===
                  USER_ROLE.OWNER ? (
                    <Tooltip
                      placement="top"
                      arrow
                      title="Owner"
                    >
                      <span>
                        <IconFemboyhotline />
                      </span>
                    </Tooltip>
                  ) : null}
                </div>
                <form
                  onSubmit={onSubmitPostComment}
                >
                  <InputMarkdown
                    value={
                      watchPostComment(
                        'content',
                      ) || ''
                    }
                    onChange={(v) =>
                      setValuePostComment(
                        'content',
                        v,
                      )
                    }
                    required
                    label="Comment"
                    placeholder="Your comment"
                    autosize
                    minLines={5}
                    maxLines={10}
                    error={
                      formErrorsPostComment
                        ?.content?.message
                    }
                  />
                  <div className="comment-new-options">
                    <div className="comment-new-options-left">
                      <div className="comment-anonymous-wrapper">
                        <FormControlLabel
                          className="checkbox"
                          label={
                            <div className="checkbox-label">
                              <span>
                                Comment as
                                anonymous
                              </span>
                              <InfoHover text="Your account information will be hidden from all users except you and admins." />
                            </div>
                          }
                          control={
                            <Checkbox
                              {...registerPostComment(
                                'anonymous',
                              )}
                            />
                          }
                        />
                      </div>
                    </div>
                    <div className="comment-new-options-right">
                      <Button
                        disabled={
                          isFormSubmittingPostComment
                        }
                        type="submit"
                      >
                        Post
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        ) : !loadingUser && !user ? (
          <div className="post-comment-new-not-logged">
            <span className="post-comment-new-not-logged-text">
              Want to comment? Please{' '}
              <span
                className="post-comment-new-register-btn"
                onClick={() =>
                  navigate(ROUTES.register)
                }
              >
                Register
              </span>{' '}
              or{' '}
              <span
                className="post-comment-new-login-btn"
                onClick={() =>
                  navigate(ROUTES.login)
                }
              >
                Log in
              </span>{' '}
              !
            </span>
          </div>
        ) : null}
        <CommentsContainer
          root
          user={user}
          comments={comments}
          commentReplies={commentMap}
          forumId={forumId}
          expandReplies={expandReplies}
          collapseReplies={collapseReplies}
          fetchReplies={fetchReplies}
          refetchComments={fetchComments}
          deleteComment={deleteComment}
        />
        <Paginator
          props={{
            total: siblingComments,
            perPage,
          }}
          paginationProps={{
            page: Number(
              searchParams.get('page') || 1,
            ),
            onChange: (_, page) =>
              onPageChange(page),
          }}
        />
      </div>
    </ForumPostStyle>
  );
};

export default ForumPost;

export namespace NForumPost {
  export interface IFetchProps {
    id: string;
    open?: boolean;
    refetch?: boolean;
    limit?: number;
    offset?: number;
    append?: boolean;
    replace?: boolean;
  }

  export interface IFormPostEdit {
    title: string;
    content: string;
  }

  export interface IFormPostComment {
    content: string;
    anonymous: boolean;
  }
}

const ForumPostStyle = styled.div`
  flex-shrink: 0;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  padding: 20px 50px;

  .checkbox-label {
    display: flex;
    align-items: center;
    column-gap: 5px;
  }

  .post-manager {
    margin-top: 10px;
    display: flex;
    column-gap: 10px;
    background-color: ${({ theme }) =>
      theme?.palette?.background_2?.default};
    padding: 10px;
    border-radius: 10px;
  }
  .post-manager-admin {
    margin-top: 10px;
    background-color: ${({ theme }) =>
      theme?.palette?.background_2?.default};
    padding: 10px;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    row-gap: 10px;
  }

  .post-title {
    margin-bottom: 12px;
    > h2 {
      overflow-wrap: break-word;
    }
  }

  .post-container {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
  }

  .post-author-container {
    display: flex;
    column-gap: 20px;
    margin-bottom: 15px;
    .post-author-left {
      .MuiAvatar-root {
        cursor: pointer;
      }
    }
    .post-author-right {
      .post-author-right-top {
        display: flex;
        column-gap: 5px;
        align-items: center;
        .author-discord {
          font-size: 14px;
          margin-left: 10px;
          display: inline-flex;
          align-items: center;
          column-gap: 5px;
          color: ${({ theme }) =>
            theme?.palette?.text?.secondary};
        }
      }
      .post-author-username {
        cursor: pointer;
        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .comments-container-root {
    margin-top: 20px;
  }

  .post-content {
    margin-bottom: 20px;
  }

  /* Shared rendered-markdown styling. */
  .post-content,
  .comment-content {
    /* The global reset zeroes heading/paragraph margins; rendered user
       content needs them back or every block runs together. */
    > p,
    > h1,
    > h2,
    > h3,
    > h4,
    > h5,
    > h6,
    > blockquote,
    > ul,
    > ol,
    > pre {
      margin: 0 0 0.75em;
    }

    > *:last-child {
      margin-bottom: 0;
    }

    code {
      font-size: 0.9em;
      padding: 1px 5px;
      border-radius: 4px;
      background: ${({ theme }) =>
        theme?.palette?.action?.hover ??
        'rgba(255,255,255,0.08)'};
    }
    .md-spoiler {
      background: ${({ theme }) =>
        theme?.palette?.background?.paper ??
        '#333'};
      color: transparent;
      cursor: pointer;
      &:hover,
      &:focus {
        color: inherit;
      }
    }
    .md-link {
      text-decoration: underline;
      cursor: pointer;
    }
    .md-code-block {
      padding: 8px 10px;
      border-radius: 4px;
      overflow-x: auto;
      background: ${({ theme }) =>
        theme?.palette?.background?.paper ??
        '#333'};
    }
    .md-subtext {
      opacity: 0.6;
      font-size: 0.9em;
    }
  }

  .post-user-options {
    margin-top: 10px;
    display: flex;
    .vote-box {
      .vote-up-btn,
      .vote-down-btn {
        &.vote-voted {
          color: ${({ theme }) =>
            theme?.palette?.primary?.main};
        }
      }

      .vote-up-btn {
        color: ${({ theme }) =>
          theme?.palette?.text?.primary};
      }
      .vote-down-btn {
        color: ${({ theme }) =>
          theme?.palette?.text?.primary};
      }
    }
  }

  .post-comment-new {
    width: 100%;
    margin-top: 50px;
    display: flex;
    column-gap: 20px;
    min-height: 150px;
    .comment-new-left {
      .MuiAvatar-root {
        cursor: pointer;
      }
    }
    .comment-new-right {
      /*overflow: hidden;*/
      max-width: 100%;
      flex-grow: 1;
      flex-shrink: 1;
      .comment-new-right-inner {
        display: flex;
        flex-direction: column;
        row-gap: 10px;
        height: 100%;
        .comment-new-author {
          display: flex;
          column-gap: 5px;
        }
        .input-markdown {
          flex-grow: 1;
        }
        > button {
          align-self: flex-end;
        }
        .comment-new-options {
          display: flex;
          justify-content: space-between;
          margin-top: 8px;
          .comment-new-options-left {
            flex-grow: 1;
            display: flex;
            justify-content: flex-start;
          }
          .comment-new-options-right {
            flex-grow: 1;
            display: flex;
            justify-content: flex-end;
          }
        }
      }
    }
  }

  .paginator {
    display: flex;
    justify-content: center;
    margin-top: auto;
  }

  .post-comment-new-not-logged {
    .post-comment-new-not-logged-text {
      .post-comment-new-register-btn,
      .post-comment-new-login-btn {
        cursor: pointer;
        color: ${({ theme }) =>
          theme?.palette?.primary?.main};
        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  ${CSSMediaSize.phone_big} {
    padding: 20px 10px;
    .comments-container-root {
      overflow-x: auto;
    }
    .post-author-container {
      .post-author-right {
        .post-author-right-top {
          flex-wrap: wrap;
        }
      }
    }
  }
`;
