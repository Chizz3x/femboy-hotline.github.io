import { ContentCopy } from '@mui/icons-material';
import IconButton, {
  IconButtonProps,
} from '@mui/material/IconButton';
import Tooltip, {
  TooltipProps,
} from '@mui/material/Tooltip';
import styled from 'styled-components';
import React from 'react';
import copyToClipboard from '../../utils/copy-to-clipboard';

const CopyButton = (
  props: NCopyButton.IProps,
) => {
  const {
    tooltipProps,
    iconButtonProps,
    icon,
    data,
    interactive = false,
  } = props;

  const idleLabel = tooltipProps?.title || 'copy';
  const [copied, setCopied] =
    React.useState(false);
  const timeoutRef = React.useRef<number | null>(
    null,
  );

  React.useEffect(
    () => () => {
      if (timeoutRef.current !== null)
        window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  const handleCopy = () => {
    if (!copyToClipboard(data)) return;

    setCopied(true);
    if (timeoutRef.current !== null)
      window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(
      () => setCopied(false),
      2000,
    );
  };

  return (
    <CopyButtonStyle className="copy-button">
      <Tooltip
        arrow
        placement="right"
        {...tooltipProps}
        disableFocusListener
        disableInteractive={!interactive}
        title={copied ? 'Copied!' : idleLabel}
      >
        <IconButton
          className="copy-icon-btn"
          sx={{ padding: 0 }}
          disableRipple
          onClick={handleCopy}
          {...iconButtonProps}
        >
          {icon || <ContentCopy />}
        </IconButton>
      </Tooltip>
    </CopyButtonStyle>
  );
};

export { CopyButton };

export namespace NCopyButton {
  export interface IProps {
    data: string;
    /** Let hovering the tooltip itself keep it open. Default false. */
    interactive?: boolean;
    tooltipProps?: Partial<TooltipProps>;
    iconButtonProps?: IconButtonProps;
    icon?: JSX.Element;
  }
}

const CopyButtonStyle = styled.span`
  .copy-icon-btn {
    color: ${({ theme }) =>
      theme?.palette?.text?.primary} !important;
    svg {
      width: 18px;
    }
  }
`;
