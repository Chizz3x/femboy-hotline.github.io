import React from 'react';
import styled from 'styled-components';
import { Button } from '@mui/material';
import { changeModals, NModals } from '../modals';
import { ModalLayout } from '../layout';

const name = 'ModalConfirmLockdown';

const Modal = (
  props: NModalConfirmLockdown.IProps,
) => {
  const { locked, message, onConfirm } = props;

  const closeModal = () => {
    window.dispatchEvent(
      changeModals({ [name]: null }),
    );
  };

  const confirm = () => {
    onConfirm?.();
    closeModal();
  };

  return (
    <ModalLayout
      {...props}
      showHeader
      hideCloseButton
      title={
        locked
          ? 'Lock the site for everyone except admins?'
          : 'Unlock the site for everyone?'
      }
      name={name}
    >
      <div>
        <p>
          {locked
            ? 'Everyone except admins will see only your message until you unlock.'
            : 'All visitors will be able to browse the site again.'}
        </p>
        {locked && message ? (
          <ModalConfirmLockdownStyle>
            {message}
          </ModalConfirmLockdownStyle>
        ) : null}
        <ModalConfirmLockdownActions>
          <Button onClick={closeModal}>
            Cancel
          </Button>
          <Button onClick={confirm}>
            {locked ? 'Lock' : 'Unlock'}
          </Button>
        </ModalConfirmLockdownActions>
      </div>
    </ModalLayout>
  );
};

export { name, Modal };

export namespace NModalConfirmLockdown {
  export interface IProps
    extends NModals.IDefaultProps {
    locked: boolean;
    message?: string;
    onConfirm?: () => void;
  }
}

const ModalConfirmLockdownStyle = styled.div`
  margin: 12px 0;
  padding: 10px;
  border-radius: 4px;
  background: ${({ theme }) =>
    theme?.palette?.background?.paper ?? '#333'};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

const ModalConfirmLockdownActions = styled.div`
  display: flex;
  justify-content: flex-end;
`;
