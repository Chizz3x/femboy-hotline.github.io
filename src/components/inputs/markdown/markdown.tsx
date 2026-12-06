import React from 'react';
import styled from 'styled-components';
import { TextField } from '@mui/material';
import { Markdown } from '../../../markdown/render';

/**
 * Discord-style editor: a transparent textarea sits over a rendered copy of
 * its value, so markdown characters stay visible while the text they wrap is
 * styled. The outer field is MUI's so border, placeholder and error states
 * match every other input.
 */
export const InputMarkdown = (
  props: NInputMarkdown.IProps,
) => {
  const {
    value,
    onChange,
    placeholder,
    error,
    required,
    label,
  } = props;

  return (
    <InputMarkdownStyle>
      <TextField
        label={label}
        size="small"
        required={required}
        error={!!error}
        helperText={error}
        multiline
        fullWidth
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        InputProps={{
          inputComponent: BackdropInput as any,
          inputProps: { value },
        }}
      />
    </InputMarkdownStyle>
  );
};

// Rendered underneath the transparent textarea by MUI's InputBase.
const BackdropInput = React.forwardRef(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ({ value, onChange, ...rest }: any, _ref) => {
    const backdropRef =
      React.useRef<HTMLDivElement | null>(null);

    return (
      <div className="md-editor">
        <div
          className="md-backdrop"
          aria-hidden="true"
          ref={(el) => {
            backdropRef.current = el;
          }}
        >
          <div className="md-backdrop-inner">
            <Markdown editor content={value} />
          </div>
        </div>
        <textarea
          {...rest}
          value={value}
          onChange={onChange}
          onScroll={(e) => {
            // The textarea scrolls its own content; mirror it or the styled
            // layer stays put while the text moves.
            if (backdropRef.current)
              backdropRef.current.scrollTop =
                e.currentTarget.scrollTop;
          }}
        />
      </div>
    );
  },
);

// The textarea paints the text; the backdrop paints the styling. Both have to
// share every metric that affects glyph position or the caret drifts.
const InputMarkdownStyle = styled.div`
  /* Fixed height with both layers scrolling together; the textarea's scroll
     position is mirrored onto the backdrop in JS. */
  .md-editor {
    position: relative;
    width: 100%;
    height: 240px;
  }

  .md-backdrop,
  textarea {
    display: block;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: none;
    outline: none;
    background: transparent;
    font-family: inherit;
    font-size: inherit;
    font-weight: 400;
    font-style: normal;
    letter-spacing: normal;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    tab-size: 4;
    resize: none;
    overflow-y: auto;
    /* A visible scrollbar would sit over the text; the textarea shows one. */
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  }

  /* Sits under the textarea and scrolls to match it. */
  .md-backdrop {
    padding-bottom: 2px;
    pointer-events: none;
    color: inherit;

    /* Blocks must not change glyph metrics, or this layer stops matching the
       textarea and the caret drifts. Size/weight/spacing are all pinned. */
    p,
    h1,
    h2,
    h3,
    blockquote,
    ul,
    ol,
    pre {
      margin: 0;
      padding: 0;
      font: inherit;
      font-size: inherit;
      font-weight: 400;
      line-height: inherit;
      letter-spacing: inherit;
      text-transform: none;
    }

    /* Headings read as bold without changing advance width. */
    h1,
    h2,
    h3 {
      text-shadow: 0.5px 0 0 currentColor;
    }
    ul,
    ol {
      padding: 0;
      list-style: none;
    }
    .md-code-block,
    blockquote {
      padding: 0;
      border: none;
    }

    /* Fences get the same tint as the block so it reads as one unit. */
    .md-code-block-editor {
      background: ${({ theme }) =>
        theme?.palette?.action?.hover ??
        'rgba(255,255,255,0.08)'};
      border-radius: 3px;
    }
    .md-code-block-editor .md-marker {
      opacity: 1;
    }

    .md-marker {
      opacity: 0.5;
    }

    /* Faux styles: real bold/italic change glyph advance and desync the
       layers, which puts the caret between characters. */
    strong {
      font-weight: 400;
      text-shadow: 0.5px 0 0 currentColor;
    }
    em {
      font-style: normal;
      display: inline-block;
      transform: skewX(-8deg);
    }
    s {
      text-decoration: line-through;
    }
    /* Monospace changes advance width, so the pill is background/shadow only
       and the font stays inherited. */
    code {
      font-family: inherit;
      font-size: inherit;
      padding: 0 2px;
      background: ${({ theme }) =>
        theme?.palette?.action?.hover ??
        'rgba(255,255,255,0.08)'};
      border-radius: 3px;
    }

    /* The backticks belong to the pill, so they are not dim markers. */
    .md-inline-code .md-marker {
      opacity: 1;
    }

    /* Readable while editing, still obviously hidden in the published post. */
    .md-spoiler {
      opacity: 0.35;
    }
    .md-link {
      text-decoration: underline;
    }
  }

  /* Overlaid on the backdrop, which is what determines the field height. */
  textarea {
    position: absolute;
    inset: 0;
    height: 100%;
    color: transparent;
    caret-color: ${({ theme }) =>
      theme?.palette?.text?.primary ?? '#fff'};

    &::placeholder {
      color: transparent;
    }
  }

  .MuiFormHelperText-root {
    margin-left: 0;
  }
`;

export namespace NInputMarkdown {
  export interface IProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    error?: string;
    required?: boolean;
    label?: string;
  }
}
