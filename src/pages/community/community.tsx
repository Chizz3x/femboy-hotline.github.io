import React from 'react';
import useAxios from 'axios-hooks';
import { Skeleton } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import { Paginator } from '../../components/paginator';
import CardItem from '../../components/user-card-item';
import { API_ROUTES } from '../../routes';
import useGridColumns from '../../utils/hooks/use-grid-columns';
import {
	PageStyle,
	PageHeaderStyle,
} from './style';

// Cards stretch between these bounds; column count follows from the width.
const MIN_CARD_WIDTH = 300;
const MAX_CARD_WIDTH = 500;

// Page size = columns x rows, but never below MIN_PAGE_SIZE so a single-column
// phone layout still shows a useful number of cards.
const ROWS_PER_PAGE = 3;
const MIN_PAGE_SIZE = 12;
// Backend caps `limit` at 20.
const MAX_PAGE_SIZE = 20;

const Community = () => {
	const [searchParams, setSearchParams] =
		useSearchParams();

	const gridRef =
		React.useRef<HTMLDivElement>(null);
	const columns = useGridColumns(gridRef);
	const perPage = Math.min(
		Math.max(
			Math.max(columns, 1) * ROWS_PER_PAGE,
			MIN_PAGE_SIZE,
		),
		MAX_PAGE_SIZE,
	);

	const requestedPage = Math.max(
		Number(searchParams.get('page') || 1),
		1,
	);

	const [{ data: cardsData, loading }] = useAxios(
		{
			method: 'GET',
			url: API_ROUTES.cards,
			params: {
				offset: (requestedPage - 1) * perPage,
				limit: perPage,
			},
		},
		{ useCache: false, autoCancel: true },
	);

	const cards = cardsData?.data?.cards;
	const total = cardsData?.data?.total;

	// Resizing changes perPage, which can leave the current page beyond the
	// last one (empty results). Clamp back to the final valid page.
	React.useEffect(() => {
		if (typeof total !== 'number') return;
		const lastPage = Math.max(
			Math.ceil(total / perPage),
			1,
		);
		if (requestedPage > lastPage)
			onPageChange(lastPage);
	}, [total, perPage, requestedPage]);

	const onPageChange = (page: number) => {
		const next = new URLSearchParams(
			searchParams,
		);
		if (page === 1) next.delete('page');
		else next.set('page', page.toString());
		setSearchParams(next);
	};

	return (
		<PageStyle
			$minCardWidth={MIN_CARD_WIDTH}
			$maxCardWidth={MAX_CARD_WIDTH}
		>
			<PageHeaderStyle>
				<h2>Community</h2>
				<p>
					Profiles shared publicly by members.
				</p>
			</PageHeaderStyle>

			<div
				className="community-grid"
				ref={gridRef}
			>
				{loading
					? Array.from({ length: perPage }).map(
							(_, i) => (
								<Skeleton
									key={i}
									variant="rectangular"
									height={160}
								/>
							),
					  )
					: null}

				{!loading && !cards?.length ? (
					<div className="community-empty">
						No public profiles yet.
					</div>
				) : null}

				{!loading &&
					cards?.map((card: any) => (
						<CardItem
							key={card._id}
							card={card}
						/>
					))}
			</div>

			<Paginator
				props={{ total: total || 0, perPage }}
				paginationProps={{
					page: Number(
						searchParams.get('page') || 1,
					),
					onChange: (_, page) =>
						onPageChange(page),
				}}
			/>
		</PageStyle>
	);
};

export default Community;
