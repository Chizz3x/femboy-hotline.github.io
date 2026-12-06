import React from 'react';
import styled from 'styled-components';
import { CircularProgress } from '@mui/material';

/**
 * Shown while the site-lock status is still unknown, so the page never
 * flashes its real content and then swaps to the lockdown screen.
 */
export const SiteLoading = () => (
  <SiteLoadingStyle>
    <CircularProgress />
  </SiteLoadingStyle>
);

const SiteLoadingStyle = styled.div`
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) =>
    theme?.palette?.background?.default ??
    '#111'};
  z-index: 9999;
`;
