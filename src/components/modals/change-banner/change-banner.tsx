import React from 'react';
import styled from 'styled-components';
import useAxios from 'axios-hooks';
import { Button } from '@mui/material';
import { StatusCodes } from 'http-status-codes';
import { toast } from 'react-toastify';
import { PhotoCamera as PhotoCameraIcon } from '@mui/icons-material';
import { handleError } from '../../../utils/handle-error';
import { changeModals, NModals } from '../modals';
import { ModalLayout } from '../layout';
import classes from '../../../utils/classes';
import {
  API_ROUTES,
  CLOUDINARY_API_ROUTES,
} from '../../../routes';
import { getUniqueId } from '../../../scripts/unique-id-manager';
import { Auth } from '../../../utils/auth';
import {
  useDispatch,
  useSelector,
} from '../../../store/store';
import { fetchUser } from '../../../store/slices/user';
import buildApiRoute from '../../../utils/build-api-route';
import checkUpload from '../../../utils/check-upload';

const defaultImage = 'astolfo-1.png';
const images: NModalChangeBanner.IImage[] = [
  {
    name: 'Simple Astolfo',
    fileName: 'astolfo-1.png',
  },
  {
    name: 'Horny',
    fileName: 'horny.png',
  },
];

const name = 'ModalChangeBanner';
const Modal = (
  props: NModalChangeBanner.IProps,
) => {
  const { user, loading } = useSelector(
    (st) => st.user,
  );
  const dispatch = useDispatch();

  const [selected, setSelected] =
    React.useState<NModalChangeBanner.IImage | null>(
      null,
    );
  const [currentImage, setCurrentImage] =
    React.useState<string | null>(null);
  const [custom, setCustom] = React.useState<
    string | null
  >(null);

  const [, userChangeBanner] = useAxios(
    {
      method: 'POST',
      url: API_ROUTES.changeBanner,
    },
    { manual: true, autoCancel: true },
  );

  const changeBanner = (
    image: NModalChangeBanner.IImage,
  ) => {
    setSelected(image);
  };

  const uploadCustom = () => {
    window.dispatchEvent(
      changeModals({
        ModalUploadBanner: { open: true },
      }),
    );
  };

  const handleSave = async () => {
    try {
      await userChangeBanner({
        headers: {
          uniqueId: getUniqueId(),
        },
        data: {
          banner: selected?.fileName,
        },
      });

      window.dispatchEvent(
        changeModals({ [name]: null }),
      );
      toast('Banner changed', {
        type: 'success',
      });
      dispatch(fetchUser());
    } catch (error) {
      // The axios interceptor already surfaced the API error.
      handleError(
        error,
        'Failed to change banner',
      );
    }
  };

  const handleStates = async () => {
    if (user?.banner) {
      setSelected(
        images.find(
          (f) => f.fileName === user?.banner,
        ) || null,
      );
      setCurrentImage(user?.banner);
      setCustom(null);
    } else if (user?.banner_custom) {
      const imagePath = buildApiRoute(
        CLOUDINARY_API_ROUTES.getUpload,
        {
          folder: `banners`,
          name: `${user?._id}_${user?.banner_custom}.webp`,
        },
      );
      const uploadedImage = await checkUpload(
        imagePath,
      );

      if (uploadedImage) {
        setSelected(null);
        setCurrentImage(null);
        setCustom(imagePath);
      } else {
        setSelected(
          images.find(
            (f) => f.fileName === defaultImage,
          ) || null,
        );
        setCurrentImage(defaultImage);
        setCustom(null);
      }
    } else {
      setSelected(
        images.find(
          (f) => f.fileName === defaultImage,
        ) || null,
      );
      setCurrentImage(defaultImage);
      setCustom(null);
    }
  };

  React.useEffect(() => {
    handleStates();
  }, []);

  return (
    <ModalLayout
      showHeader
      title="Change banner"
      {...props}
      name={name}
    >
      <ModalChangeBannerStyle>
        <div className="content">
          {images.map((m, i) => (
            <div
              key={i}
              className={classes(
                'image-box',
                selected?.fileName === m.fileName
                  ? 'selected'
                  : '',
              )}
              onClick={() => changeBanner(m)}
            >
              <div
                className="image"
                style={{
                  backgroundImage: `url(/img/banners/${m.fileName})`,
                }}
              />
            </div>
          ))}
          <div
            className={classes(
              'image-box',
              'image-box-custom',
              custom && !loading
                ? 'uploaded'
                : '',
            )}
            onClick={() => uploadCustom()}
          >
            <div
              className={classes(
                'choose-image',
                custom
                  ? 'choose-image-uploaded'
                  : '',
              )}
            >
              <PhotoCameraIcon />
              <span>
                {custom && !loading
                  ? 'Change'
                  : 'Upload'}
              </span>
            </div>
            {custom ? (
              <div
                className="image"
                style={{
                  backgroundImage: `url(${custom})`,
                }}
              />
            ) : null}
          </div>
        </div>
        <div className="modal-footer">
          <Button
            disabled={
              loading ||
              selected?.fileName ===
                currentImage ||
              !selected
            }
            onClick={handleSave}
          >
            Save
          </Button>
        </div>
      </ModalChangeBannerStyle>
    </ModalLayout>
  );
};

export { name, Modal };

export namespace NModalChangeBanner {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  export interface IProps
    extends NModals.IDefaultProps {
    //
  }

  export interface IImage {
    name: string;
    fileName: string;
  }
}

const ModalChangeBannerStyle = styled.div`
  max-width: 500px;
  width: 300px;
  > h2 {
    color: ${({ theme }) =>
      theme?.palette?.primary?.main};
  }
  .content {
    display: flex;
    flex-direction: column;
    flex-wrap: wrap;
    row-gap: 10px;
    column-gap: 10px;
    .image-box {
      flex-grow: 1;
      cursor: pointer;
      position: relative;
      border: 3px solid transparent;
      border-radius: 3px;
      .choose-image {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        width: 100%;
        height: 100%;
        font-size: 12px;
        background-color: ${({ theme }) =>
          theme?.palette?.background?.default};
      }
      &.selected {
        border-color: ${({ theme }) =>
          theme?.palette?.primary?.light};
      }
      .image {
        width: 100%;
        height: 76px;
        background-position: center;
        background-repeat: no-repeat;
        background-size: cover;
        border-radius: 3px;
      }
    }
    .image-box-custom {
      position: relative;
      height: 76px;
      &.uploaded {
        .choose-image {
          opacity: 0;
          &:hover {
            opacity: 0.8;
          }
        }
      }
      .choose-image {
        position: absolute;
        top: 0;
        left: 0;
      }
    }
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 15px;
  }
`;
