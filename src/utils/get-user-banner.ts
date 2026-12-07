import { CLOUDINARY_API_ROUTES } from '../routes';
import buildApiRoute from './build-api-route';

export default (user: any) => {
  return user?.banner_custom
    ? buildApiRoute(
        CLOUDINARY_API_ROUTES.getUpload,
        {
          folder: 'banners',
          name: `${user?._id}_${user?.banner_custom}`,
        },
      )
    : `/img/banners/${
        user?.banner || 'astolfo-1.png'
      }`;
};
