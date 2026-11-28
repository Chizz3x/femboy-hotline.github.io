import React from 'react';

/**
 * Tracks how many columns a CSS grid currently lays out.
 *
 * Measures the real computed `grid-template-columns` rather than re-deriving
 * the breakpoints, so it always agrees with what the browser actually did.
 */
const useGridColumns = (
	ref: React.RefObject<HTMLElement>,
): number => {
	const [columns, setColumns] = React.useState(1);

	React.useEffect(() => {
		const el = ref.current;
		if (!el) return undefined;

		const measure = () => {
			const template =
				window.getComputedStyle(
					el,
				).gridTemplateColumns;
			const count = template
				? template.split(' ').filter(Boolean)
						.length
				: 1;
			setColumns((prev) =>
				prev === count ? prev : count,
			);
		};

		measure();

		const observer = new ResizeObserver(measure);
		observer.observe(el);

		return () => observer.disconnect();
	}, [ref]);

	return columns;
};

export default useGridColumns;
