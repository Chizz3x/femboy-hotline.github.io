import React from 'react';
import Prism from 'prismjs';
import { changeModals } from '../components/modals/modals';
import {
  BlockToken,
  InlineToken,
  parseBlocks,
} from './tokenize';

const openLink = (url: string) => {
  window.dispatchEvent(
    changeModals({ ModalOpenLink: { url } }),
  );
};

// In `editor` mode the delimiters stay visible (dimmed) so this layer is the
// same width as the textarea behind it; otherwise the caret drifts.
const Marker = ({
  children,
}: {
  children: string;
}) =>
  children ? (
    <span className="md-marker">{children}</span>
  ) : null;

const renderInline = (
  tokens: InlineToken[],
  keyPrefix: string,
  editor: boolean,
) =>
  tokens.map((t, i) => {
    const key = `${keyPrefix}-${i}`;
    const markerOpen = editor ? (
      <Marker>{t.open ?? ''}</Marker>
    ) : null;
    const markerClose = editor ? (
      <Marker>{t.close ?? ''}</Marker>
    ) : null;

    // Nested runs render their own children; leaves fall back to text.
    const content =
      t.children && t.children.length
        ? renderInline(t.children, key, editor)
        : t.text;

    switch (t.type) {
      case 'bold':
        return (
          <React.Fragment key={key}>
            {markerOpen}
            <strong>{content}</strong>
            {markerClose}
          </React.Fragment>
        );
      case 'italic':
        return (
          <React.Fragment key={key}>
            {markerOpen}
            <em>{content}</em>
            {markerClose}
          </React.Fragment>
        );
      case 'underline':
        return (
          <React.Fragment key={key}>
            {markerOpen}
            <u>{content}</u>
            {markerClose}
          </React.Fragment>
        );
      case 'strike':
        return (
          <React.Fragment key={key}>
            {markerOpen}
            <s>{content}</s>
            {markerClose}
          </React.Fragment>
        );
      case 'code':
        // Backticks sit inside the pill so the whole run reads as code.
        return editor ? (
          <code
            key={key}
            className="md-inline-code"
          >
            <span className="md-marker">
              {t.open}
            </span>
            {content}
            <span className="md-marker">
              {t.close}
            </span>
          </code>
        ) : (
          <code key={key}>{content}</code>
        );
      case 'spoiler':
        // Revealed on hover/focus by CSS; content stays selectable.
        return (
          <React.Fragment key={key}>
            {markerOpen}
            <span
              className="md-spoiler"
              tabIndex={0}
              role="button"
            >
              {content}
            </span>
            {markerClose}
          </React.Fragment>
        );
      case 'link': {
        const { href } = t;
        if (!href)
          return (
            <React.Fragment key={key}>
              {content}
            </React.Fragment>
          );
        return (
          <React.Fragment key={key}>
            {markerOpen}
            {/* A span, not an anchor: no href means nothing can execute, and
                the destination is confirmed in a modal before opening. */}
            <span
              className="md-link"
              role="link"
              tabIndex={0}
              onClick={() => openLink(href)}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' ||
                  e.key === ' '
                )
                  openLink(href);
              }}
            >
              {content}
            </span>
            {markerClose}
          </React.Fragment>
        );
      }
      default: {
        // `open` on a text token marks an escape; the backslash is only
        // shown while editing, the published post shows the bare character.
        const escaped = !!t.open;
        return (
          <React.Fragment key={key}>
            {escaped && editor ? (
              <span className="md-marker">
                {t.open}
              </span>
            ) : null}
            {t.text}
          </React.Fragment>
        );
      }
    }
  });

const renderBlock = (
  b: BlockToken,
  i: number,
  editor: boolean,
) => {
  const key = `b-${i}`;

  if (b.type === 'code-block') {
    if (editor)
      // Fences must be visible or this layer is shorter than the textarea.
      // One tinted block containing both fences and the body, so the whole
      // thing reads as a code block while editing.
      return (
        <div
          key={key}
          className="md-code-block md-code-block-editor"
        >
          <span className="md-marker">```</span>
          <br />
          {b.raw}
          <br />
          <span className="md-marker">```</span>
        </div>
      );

    return (
      <pre key={key} className="md-code-block">
        <code>{b.raw}</code>
      </pre>
    );
  }

  // An empty block renders 0px tall, so the overlay would be shorter than the
  // textarea and every later line would sit one row too high. A zero-width
  // space keeps the line box alive without affecting what the text says.
  const isEmpty = !b.inlines.length;
  const inner =
    isEmpty && editor
      ? '​'
      : renderInline(b.inlines, key, editor);

  // The editor must reproduce the marker characters too, or the textarea
  // text and this layer diverge and the caret drifts.
  const prefix =
    editor && b.prefix ? (
      <span className="md-marker">
        {b.prefix}
      </span>
    ) : null;

  switch (b.type) {
    case 'heading-one':
      return (
        <h1 key={key}>
          {prefix}
          {inner}
        </h1>
      );
    case 'heading-two':
      return (
        <h2 key={key}>
          {prefix}
          {inner}
        </h2>
      );
    case 'heading-three':
      return (
        <h3 key={key}>
          {prefix}
          {inner}
        </h3>
      );
    case 'block-quote':
      return (
        <blockquote key={key}>
          {prefix}
          {inner}
        </blockquote>
      );
    case 'list-item':
      return (
        <li key={key}>
          {prefix}
          {inner}
        </li>
      );
    case 'numbered-list-item':
      return (
        <li key={key}>
          {prefix}
          {inner}
        </li>
      );
    case 'subtext':
      return (
        <p key={key} className="md-subtext">
          {prefix}
          {inner}
        </p>
      );
    default:
      return <p key={key}>{inner}</p>;
  }
};

/** Groups consecutive list items so they render as a single <ul>/<ol>. */
const groupBlocks = (blocks: BlockToken[]) => {
  const out: (BlockToken | BlockToken[])[] = [];

  for (const b of blocks) {
    const isList =
      b.type === 'list-item' ||
      b.type === 'numbered-list-item';
    const prev = out[out.length - 1];

    if (
      isList &&
      Array.isArray(prev) &&
      (prev[0].type === 'list-item') ===
        (b.type === 'list-item')
    ) {
      prev.push(b);
    } else if (isList) {
      out.push([b]);
    } else {
      out.push(b);
    }
  }

  return out;
};

export const Markdown = ({
  content,
  editor,
}: {
  content: string;
  editor: boolean;
}) => {
  const blocks = groupBlocks(
    parseBlocks(content || ''),
  );

  return (
    <>
      {blocks.map((b, i) =>
        Array.isArray(b) ? (
          b[0].type === 'list-item' ? (
            <ul key={`l-${i}`}>
              {b.map((item, j) =>
                renderBlock(
                  item,
                  i * 100 + j,
                  editor,
                ),
              )}
            </ul>
          ) : (
            <ol key={`l-${i}`}>
              {b.map((item, j) =>
                renderBlock(
                  item,
                  i * 100 + j,
                  editor,
                ),
              )}
            </ol>
          )
        ) : (
          renderBlock(b, i, editor)
        ),
      )}
    </>
  );
};
