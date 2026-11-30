import React from 'react';
import Popover, {
  PopoverProps,
} from '@mui/material/Popover';
import styled from 'styled-components';

/**
 * Shared popover shell used across the app.
 *
 * Owns the common paper styling (rounded corners, spacing, flex column) so
 * every popover looks the same. Content and any layout-specific rules are
 * passed as children / via `className`.
 */
const PopoverBase = React.forwardRef<
  HTMLDivElement,
  NPopoverBase.IProps
>(
  (
    {
      maxWidth = 250,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    return (
      <PopoverBaseStyle
        ref={ref}
        className={className}
        $maxWidth={maxWidth}
        {...rest}
      >
        {children}
      </PopoverBaseStyle>
    );
  },
);

PopoverBase.displayName = 'PopoverBase';

export default PopoverBase;

export namespace NPopoverBase {
  export interface IProps
    extends Omit<PopoverProps, 'children'> {
    /** Max width of the popover paper in px. Default 250. */
    maxWidth?: number;
    className?: string;
    children?: React.ReactNode;
  }
}

const PopoverBaseStyle = styled(Popover)<{
  $maxWidth: number;
}>`
  .MuiPopover-paper {
    border-radius: 10px;
    margin: 5px;
    max-width: ${({ $maxWidth }) => $maxWidth}px;
    width: 100%;
    display: flex;
    flex-direction: column;
  }
`;
