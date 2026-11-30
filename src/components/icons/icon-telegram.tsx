import React from 'react';

// Inline SVG — the project's icon font has no Telegram glyph and regenerating
// the font file isn't practical, so this stays self-contained.
const IconTelegram = (
  props: React.SVGProps<SVGSVGElement>,
) => {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M21.94 4.3a1.2 1.2 0 0 0-1.22-.2L2.8 11.01c-.86.33-.84 1.55.03 1.85l4.3 1.45 1.65 5.1c.22.68 1.09.86 1.57.33l2.36-2.6 4.4 3.23c.55.4 1.33.11 1.49-.55l3.6-14.3c.1-.43-.03-.87-.36-1.13l.1-.09ZM9.6 14.02l8.2-5.6-6.85 6.72c-.16.16-.26.37-.29.6l-.22 1.9-.84-3.62Z" />
    </svg>
  );
};

export default IconTelegram;
