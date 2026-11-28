import styled from 'styled-components';
import { CSSMediaSize } from '../../const';

export const PageStyle = styled.div<{
	$minCardWidth: number;
	$maxCardWidth: number;
}>`
	flex-shrink: 0;
	flex-grow: 1;
	display: flex;
	flex-direction: column;
	gap: 16px;
	min-width: 0;
	width: 100%;
	box-sizing: border-box;
	padding: 20px 50px;

	.community-grid {
		display: grid;
		/* Tracks share the full row width (1fr) so no space is left unused;
		   the card inside clamps to the max width. auto-fit collapses
		   empty tracks so a short list still spreads across the row. */
		grid-template-columns: repeat(
			auto-fit,
			minmax(
				${({ $minCardWidth }) => $minCardWidth}px,
				1fr
			)
		);
		justify-items: center;
		gap: 16px;
	}

	.community-empty {
		display: flex;
		justify-content: center;
		padding: 40px 0;
		color: ${({ theme }) =>
			theme?.palette?.text?.secondary};
	}

	.paginator {
		display: flex;
		justify-content: center;
	}

	${CSSMediaSize.phone_big} {
		padding: 12px;
		.community-grid {
			grid-template-columns: 1fr;
		}
	}
`;

export const PageHeaderStyle = styled.div`
	h2 {
		margin-bottom: 4px;
	}
	p {
		color: ${({ theme }) =>
			theme?.palette?.text?.secondary};
	}
`;
