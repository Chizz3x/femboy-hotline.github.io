export type InlineType =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'spoiler'
  | 'code'
  | 'link'
  | 'text';

export interface InlineToken {
  type: InlineType;
  text: string;
  /** Present on `link` tokens only. */
  href?: string;
  /**
   * Nested inline tokens, e.g. bold containing italic. Empty for leaf text.
   * When present, `text` is the plain concatenation, used for length checks.
   */
  children?: InlineToken[];
  /**
   * The literal markdown delimiters around `text`. The editor renders these so
   * the styled layer stays glyph-for-glyph identical to the textarea,
   * otherwise the caret drifts. Split, because a link opens with `[` and
   * closes with `](url)`.
   */
  open?: string;
  close?: string;
}

export type BlockType =
  | 'paragraph'
  | 'block-quote'
  | 'heading-one'
  | 'heading-two'
  | 'heading-three'
  | 'list-item'
  | 'numbered-list-item'
  | 'code-block'
  | 'subtext';

export interface BlockToken {
  type: BlockType;
  inlines: InlineToken[];
  /**
   * Leading marker of a block (`# `, `- `, `> `). Rendered by the editor so
   * the styled layer keeps the same characters as the textarea.
   */
  prefix?: string;
  /** Code blocks keep their raw text. */
  raw?: string;
}

// http(s) with a real host: at least one character, a dot, and a 2+ character
// TLD. Rejects `https://` on its own, which is not a destination.
const SAFE_HREF =
  /^https?:\/\/(?:[^\s/]+\.)+[a-z]{2,}(?:[/:?#][^\s]*)?$/i;

export const isSafeHref = (href: string) =>
  SAFE_HREF.test(href.trim());

// Inline patterns, applied left-to-right. Order matters: longer markers first
// so `***` is tried before `**` and `*`.
type NMatched = {
  type: InlineType;
  group: number;
  literal?: boolean;
  m: RegExpExecArray;
};

// `group` is the capture holding the inner text.
const INLINE_PATTERNS: {
  type: InlineType;
  re: RegExp;
  group: number;
  /** Copy `group` verbatim instead of parsing it (escapes). */
  literal?: boolean;
}[] = [
  {
    // Highest priority: consumes the backslash so the escaped character never
    // reaches the formatting rules.
    type: 'text',
    re: /\\([\\*_~|`[\]()])/,
    group: 1,
    literal: true,
  },
  {
    type: 'link',
    re: /\[([^\]\n]+)\]\(\s*([^)\s]+)\s*\)/,
    group: 1,
  },
  {
    type: 'bold',
    re: /(\*\*\*)([\s\S]+?)\1/,
    group: 2,
  },
  {
    type: 'underline',
    re: /(__)([\s\S]+?)\1/,
    group: 2,
  },
  {
    type: 'bold',
    re: /(\*\*)([\s\S]+?)\1/,
    group: 2,
  },
  {
    type: 'spoiler',
    re: /\|\|([\s\S]+?)\|\|/,
    group: 1,
  },
  {
    type: 'strike',
    re: /~~([\s\S]+?)~~/,
    group: 1,
  },
  {
    type: 'italic',
    re: /(\*)([\s\S]+?)\1/,
    group: 2,
  },
  { type: 'code', re: /`([^`\n]+)`/, group: 1 },
];

// Bounded so crafted input like `**a**b**c**…` cannot recurse without limit.
const MAX_NESTING = 4;

export const INLINE_TYPES: InlineType[] = [
  'link',
  'bold',
  'underline',
  'spoiler',
  'strike',
  'italic',
  'code',
  'text',
];

const HEADING_SUB_BLOCKS: BlockType[] = [
  'heading-one',
  'heading-two',
  'heading-three',
];

// Headings already render bold, so only non-weight styling is allowed inside.
export const HEADING_ALLOWED: InlineType[] = [
  'underline',
  'strike',
  'italic',
  'text',
];

/**
 * Splits a line into inline tokens. Formatting runs recurse into their own
 * content so `**bold *and italic***` nests; depth is capped at MAX_NESTING.
 *
 * `allow` limits which inline types may apply, used by headings.
 */
const parseInline = (
  input: string,
  depth = 0,
  allow: InlineType[] = INLINE_TYPES,
): InlineToken[] => {
  const out: InlineToken[] = [];
  let rest = input;

  // Positions where a disallowed pattern matches; an allowed pattern starting
  // there loses, so `**x**` in a heading stays literal.
  const firstMatch = (text: string) => {
    let best: NMatched | undefined;

    // A disallowed pattern starting at a position owns those delimiters, so
    // weaker ones must not fire there: `**x**` in a heading stays literal.
    const claimed = new Set(
      INLINE_PATTERNS.filter(
        (o) =>
          !allow.includes(o.type) && !o.literal,
      )
        .map((o) => o.re.exec(text)?.index)
        .filter(
          (i): i is number => i !== undefined,
        ),
    );

    for (const p of INLINE_PATTERNS.filter((x) =>
      allow.includes(x.type),
    )) {
      const m = p.re.exec(text);

      // Content made only of delimiters is not a formatted run: `***` must
      // stay literal rather than becoming italic over a bare `*`. Escapes are
      // exempt — their whole point is to emit a lone delimiter.
      const emptyContent =
        !!m &&
        !p.literal &&
        /^[*_~|`\s]*$/.test(m[p.group] ?? '');

      if (
        m &&
        !emptyContent &&
        !claimed.has(m.index) &&
        (!best || m.index < best.m.index)
      )
        best = { ...p, m };
    }

    return best;
  };

  while (rest.length) {
    const next = firstMatch(rest);

    if (!next || next.m.index > 0) {
      const plain = next
        ? rest.slice(0, next.m.index)
        : rest;
      pushText(out, plain);
      rest = next ? rest.slice(plain.length) : '';
    } else {
      const { m } = next;

      if (next.literal) {
        // Emit the raw text; the backslash is kept only so the editor shows
        // exactly what was typed, and the renderer hides it.
        out.push({
          type: 'text',
          text: m[1],
          open: '\\',
        });
        rest = rest.slice(m[0].length);
      } else if (next.type === 'link') {
        const href = m[2].trim();
        if (isSafeHref(href))
          // Brackets and target are kept as a suffix so the source text is
          // reproduced exactly in the editor.
          out.push({
            type: 'link',
            text: m[1],
            href,
            open: '[',
            close: `](${href})`,
          });
        else pushText(out, m[0]);

        rest = rest.slice(m[0].length);
      } else {
        // The delimiter is everything in the match that is not the content,
        // halved — `__test__` -> `__`.
        const whole =
          m[0].length - m[next.group].length;
        const delim =
          whole > 0
            ? m[0].slice(0, whole / 2)
            : '';
        const inner = m[next.group];

        // A closing `***` is one italic star plus the bold pair. The regex
        // takes the bold pair and leaves a star behind, so hand it back to the
        // content: `**x *y***` must parse the italic, not leak a bare `*`.
        const restAfter = rest.slice(m[0].length);
        const closingStar =
          delim === '**' &&
          restAfter.startsWith('*');

        // `***x***` matched the triple rule; it is bold wrapping italic.
        const tripleStar = delim === '***';
        const italicInside =
          tripleStar ||
          (delim === '**' &&
            inner.startsWith('*'));
        const content =
          italicInside && inner.endsWith('*')
            ? inner.slice(1, -1)
            : closingStar
            ? `${inner}*`
            : inner;

        // Code is literal: nothing inside it is parsed.
        const children =
          next.type !== 'code' &&
          depth < MAX_NESTING
            ? parseInline(
                content,
                depth + 1,
                allow,
              )
            : [];

        out.push({
          type: next.type,
          // Plain text for length checks; the tree lives in `children`.
          text: content,
          children: italicInside
            ? [
                {
                  type: 'italic',
                  text: content,
                  children,
                },
              ]
            : children,
          open: delim || undefined,
          close: delim || undefined,
        });

        // Skip the star the regex left behind, since `close` now covers it.
        rest = rest.slice(
          m[0].length +
            (closingStar && !italicInside
              ? 1
              : 0),
        );
      }
    }
  }

  return out;
};

const pushText = (
  out: InlineToken[],
  text: string,
) => {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.type === 'text')
    last.text += text;
  else out.push({ type: 'text', text });
};

const BLOCK_RULES: {
  type: BlockType;
  re: RegExp;
}[] = [
  { type: 'heading-one', re: /^#\s+(.*)$/ },
  { type: 'heading-two', re: /^##\s+(.*)$/ },
  { type: 'heading-three', re: /^###\s+(.*)$/ },
  { type: 'subtext', re: /^-#\s+(.*)$/ },
  { type: 'block-quote', re: /^>\s?(.*)$/ },
  { type: 'list-item', re: /^[-*+]\s+(.*)$/ },
  {
    type: 'numbered-list-item',
    re: /^\d+\.\s+(.*)$/,
  },
];

export const parseBlocks = (
  input: string,
): BlockToken[] => {
  const lines = input
    .replace(/\r\n/g, '\n')
    .split('\n');
  const blocks: BlockToken[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('```')) {
      const body: string[] = [];
      i++;
      while (
        i < lines.length &&
        !lines[i].startsWith('```')
      ) {
        body.push(lines[i]);
        i++;
      }
      blocks.push({
        type: 'code-block',
        inlines: [],
        raw: body.join('\n'),
        // Fences are kept as the marker so the editor can show them.
        prefix: '```',
      });
    } else {
      const rule = BLOCK_RULES.find((r) =>
        r.re.test(line),
      );
      if (rule) {
        const match = rule.re.exec(line);
        const content = match ? match[1] : '';
        blocks.push({
          type: rule.type,
          // Everything before the captured content is the block marker.
          prefix: line.slice(
            0,
            line.length - content.length,
          ),
          inlines: parseInline(
            content,
            0,
            HEADING_SUB_BLOCKS.includes(rule.type)
              ? HEADING_ALLOWED
              : INLINE_TYPES,
          ),
        });
      } else {
        blocks.push({
          type: 'paragraph',
          inlines: parseInline(line),
        });
      }
    }
  }

  return blocks;
};
