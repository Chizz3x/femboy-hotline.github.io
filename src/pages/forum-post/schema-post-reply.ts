import * as yup from 'yup';
import { NForumPost } from './ForumPost';
import requiredMessage from '../../utils/requiredMessage';
import { NCommentContainer } from './components/comments-container';

export default () => {
  return yup.object<NCommentContainer.IFormPostReply>(
    {
      content: yup
        .string()
        .label('Content')
        .trim()
        .min(1, requiredMessage('Content'))
        .max(1024)
        .required(),
      anonymous: yup
        .boolean()
        .label('Anonymous')
        .required(),
    },
  );
};
