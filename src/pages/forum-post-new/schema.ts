import * as yup from 'yup';
import { NForumPostNew } from './ForumPostNew';
import requiredMessage from '../../utils/requiredMessage';

export default () => {
  return yup.object<NForumPostNew.IForm>({
    title: yup
      .string()
      .label('Title')
      .max(64)
      .required(),
    content: yup
      .string()
      .label('Content')
      .trim()
      .min(1, requiredMessage('Content'))
      .max(2048)
      .required(),
    public: yup
      .boolean()
      .label('Public')
      .required(),
    anonymous: yup
      .boolean()
      .label('Anonymous')
      .required(),
  });
};
