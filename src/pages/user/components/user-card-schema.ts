import * as yup from 'yup';

export const TAGS_MAX_COUNT = 6;
export const TAGS_MAX_LENGTH = 24;
export const BIO_MAX_LENGTH = 1000;

const TAG_PATTERN = /^[a-zA-Z0-9]+$/;
const PHONE_LIKE_TAG = /^\d{7,}$/;

// Mirrors the backend check (utils/checks/phone-in-text-check.ts).
// "." and "/" are NOT separators: joining through them turned every date
// ("12.05.1998") into an 8-digit number and blocked ordinary text.
const PHONE_CANDIDATE = /\+?\d[\d\s()-]{5,}\d/g;

const looksLikePhone = (raw: string): boolean => {
  const digits = raw
    .replace(/[\s()\-\u00A0\u202F]/g, '')
    .replace(/^\+/, '');
  if (digits.length < 7 || digits.length > 15)
    return false;

  const groups = raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(/[\s()-]+/)
    .map((g) => g.replace(/^\+/, ''))
    .filter(Boolean);

  if (groups.length <= 1)
    return (
      digits.length >= 7 && digits.length <= 10
    );

  // A trailing 4-digit year means this is a date, not a phone number.
  const last = groups[groups.length - 1];
  if (/^(19|20)\d{2}$/.test(last)) return false;

  return (
    groups.filter((g) => g.length >= 5).length <=
    1
  );
};

const hasPhoneNumber = (
  text?: string | null,
): boolean => {
  if (!text) return false;
  const normalised = text
    .normalize('NFKC')
    .replace(/[\u00A0\u202F]/g, ' ')
    .replace(/[\u0660-\u0669]/g, (d) =>
      String(d.charCodeAt(0) - 0x0660),
    )
    .replace(/[\u06F0-\u06F9]/g, (d) =>
      String(d.charCodeAt(0) - 0x06f0),
    )
    .replace(/[\u0966-\u096F]/g, (d) =>
      String(d.charCodeAt(0) - 0x0966),
    );
  const matches = normalised.match(
    PHONE_CANDIDATE,
  );
  return !!matches?.some(looksLikePhone);
};

export default () => {
  return yup.object({
    bio: yup
      .string()
      .max(
        BIO_MAX_LENGTH,
        `Bio must be at most ${BIO_MAX_LENGTH} characters`,
      )
      .test(
        'no-phone',
        'Phone numbers are not allowed in your bio',
        (v) => !hasPhoneNumber(v),
      )
      .label('Bio'),
    tags: yup
      .array()
      .of(
        yup
          .string()
          .max(
            TAGS_MAX_LENGTH,
            `Each tag must be at most ${TAGS_MAX_LENGTH} characters`,
          )
          .matches(
            TAG_PATTERN,
            'Tags may only contain letters and numbers',
          )
          .test(
            'no-phone',
            'Phone numbers are not allowed in tags',
            (t) => !t || !PHONE_LIKE_TAG.test(t),
          ),
      )
      .max(
        TAGS_MAX_COUNT,
        `At most ${TAGS_MAX_COUNT} tags are allowed`,
      )
      .label('Tags'),
  });
};
