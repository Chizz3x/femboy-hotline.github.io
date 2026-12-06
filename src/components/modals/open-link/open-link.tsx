import React from 'react';
import styled from 'styled-components';
import { Button } from '@mui/material';
import { changeModals, NModals } from '../modals';
import { ModalLayout } from '../layout';
import { isSafeHref } from '../../../markdown/tokenize';

const name = 'ModalOpenLink';

const Modal = (props: NModalOpenLink.IProps) => {
  const { url } = props;

  const closeModal = () => {
    window.dispatchEvent(
      changeModals({ [name]: null }),
    );
  };

  const open = () => {
    if (isSafeHref(url))
      window.open(
        url,
        '_blank',
        'noopener,noreferrer',
      );
    closeModal();
  };

  return (
    <ModalLayout
      {...props}
      showHeader
      hideCloseButton
      title="Open this link?"
      name={name}
    >
      <ModalOpenLinkStyle>
        <p>
          You are about to leave Femboy Hotline
          and visit:
        </p>
        <div className="url">{url}</div>
        <ModalOpenLinkActions>
          <Button onClick={closeModal}>
            Cancel
          </Button>
          <Button onClick={open}>Open</Button>
        </ModalOpenLinkActions>
      </ModalOpenLinkStyle>
    </ModalLayout>
  );
};

export { name, Modal };

export namespace NModalOpenLink {
  export interface IProps
    extends NModals.IDefaultProps {
    url: string;
  }
}

// Full URL, wrapping rather than truncating — a shortened destination is how
// link-preview phishing works.
const ModalOpenLinkStyle = styled.div`
  .url {
    word-break: break-all;
    font-family: monospace;
    padding: 8px 0;
  }
`;

const ModalOpenLinkActions = styled.div`
  display: flex;
  justify-content: flex-end;
`;
