import React from 'react';
import styled from 'styled-components';

const BannedTag = () => {
  return (
    <BannedTagStyle className="banned-tag">
      BANNED
    </BannedTagStyle>
  );
};

export { BannedTag };

const BannedTagStyle = styled.div`
  width: min-content;
  height: min-content;
  font-size: 11px;
  color: ${({ theme }) =>
    theme?.palette?.error?.main};
  font-weight: 600;
  letter-spacing: 0;
  background-color: ${({ theme }) =>
    theme?.palette?.background?.paper};
  padding: 2px 6px;
  border-radius: 3px;
`;
