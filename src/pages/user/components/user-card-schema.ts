import * as yup from 'yup';

export const TAGS_MAX_COUNT = 6;
export const TAGS_MAX_LENGTH = 24;
export const BIO_MAX_LENGTH = 1000;

const TAG_PATTERN = /^[a-zA-Z0-9]+$/;

export default () => {
	return yup.object({
		bio: yup
			.string()
			.max(
				BIO_MAX_LENGTH,
				`Bio must be at most ${BIO_MAX_LENGTH} characters`,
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
					),
			)
			.max(
				TAGS_MAX_COUNT,
				`At most ${TAGS_MAX_COUNT} tags are allowed`,
			)
			.label('Tags'),
	});
};
