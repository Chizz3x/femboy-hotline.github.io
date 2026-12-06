import * as yup from 'yup';
import { NForumPost } from './ForumPost';
import requiredMessage from '../../utils/requiredMessage';

export default () => {
  return yup.object<NForumPost.IFormPostComment>({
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
  });
};
