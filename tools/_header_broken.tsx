import React from 'react';
import styled, {
	useTheme,
} from 'styled-components';
import {
	Link,
	useLocation,
	useNavigate,
} from 'react-router-dom';
import {
	IconButton,
	MenuItem,
	Menu,
	Button,
	Badge,
	Avatar,
	Skeleton,
	useMediaQuery,
} from '@mui/material';
import {
	CardGiftcard as CardGiftcardIcon,
	Contacts as ContactsIcon,
	Home as HomeIcon,
	Info as InfoIcon,
	Menu as MenuIcon,
	AutoStories as AutoStoriesIcon,
	PersonAdd as PersonAddIcon,
	Login as LoginIcon,
	Logout as LogoutIcon,
	Person as PersonIcon,
	Forum as ForumIcon,
	Groups as GroupsIcon,
} from '@mui/icons-material';
import axios from 'axios';
import {
	CSSMediaSize,
	PHONE_NUMBER,
} from '../../const';
import { API_ROUTES, ROUTES } from '../../routes';
import { Auth } from '../../utils/auth';
import getUserPicture from '../../utils/get-user-picture';
import NotifMenu from './components/notif-menu';
import { useSelector } from '../../store/store';

// Single source of truth for the header's responsive breakpoint. The JS flag
// (which nav to render) and the CSS rules must agree on this value, otherwise
// the layout mixes mobile markup with desktop styling.
const HEADER_COLLAPSE_BREAKPOINT = 1150;
const HEADER_COLLAPSE_QUERY = `(max-width: ${HEADER_COLLAPSE_BREAKPOINT}px)`;
const HEADER_COLLAPSE_QUERY_MQ = `@media only screen and ${HEADER_COLLAPSE_QUERY}`;

const Header = () => {
	const location = useLocation();
	const navigate = useNavigate();
	const theme = useTheme();

	const { user, loading: userDataLoading } =
		useSelector((st) => st.user);

	// Collapse to the menu before the inline links run out of room.
	const isTablet = useMediaQuery(
		HEADER_COLLAPSE_QUERY,
	);

	const [currentRoute, setCurrentRoute] =
		React.useState('');
	const [mobileMenuAnchor, setMobileMenuAnchor] =
		React.useState<null | HTMLElement>(null);
	// On mobile the brand block is tall; hide it once the user scrolls past a
	// small threshold so only the essentials stay pinned.
	const [condensed, setCondensed] =
		React.useState(false);

	const linkExclusions = user
		? ['goRegister', 'goLogin']
		: ['doLogout'];

	const getLinks = (exclude: string[] = []) => {
		return [
			{
				id: 'goHome',
				name: 'Home',
				route: ROUTES.home,
				active_check: ROUTES.home,
				icon: <HomeIcon />,
			},
			{
				id: 'goForum',
				name: 'Forum',
				route: ROUTES.forum,
				active_check: ROUTES.forum,
				icon: <ForumIcon />,
			},
			{
				id: 'goCommunity',
				name: 'Community',
				route: ROUTES.community,
				active_check: ROUTES.community,
				icon: <GroupsIcon />,
			},
		].filter(
			(f) =>
				f.route && !exclude.includes(f.route),
		) as NHeader.ILink[];
	};

	const getMoreLinks = (
		exclude: string[] = [],
	) => {
		return [
			{
				id: 'goProfile',
				name: 'Profile',
				route: user
					? ROUTES.user
					: ROUTES.register,
				active_check: ROUTES.user,
				icon: <PersonIcon />,
				group: 'Account',
			},
			{
				id: 'goAbout',
				name: 'About',
				route: ROUTES.about,
				active_check: ROUTES.about,
				icon: <InfoIcon />,
				group: 'About the site',
			},
			{
				id: 'goCrashCourse',
				name: 'Crash course',
				route: ROUTES.crashCourse,
				active_check: ROUTES.crashCourse,
				icon: <AutoStoriesIcon />,
				group: 'About the site',
			},
			{
				id: 'goContact',
				name: 'Contact',
				route: ROUTES.contact,
				active_check: ROUTES.contact,
				icon: <ContactsIcon />,
				group: 'About the site',
			},
			{
				id: 'goDonate',
				name: 'Donate',
				route: ROUTES.donate,
				active_check: ROUTES.donate,
				icon: <CardGiftcardIcon />,
				group: 'Support us',
			},
			{
				id: 'goRegister',
				name: 'Register',
				route: ROUTES.register,
				active_check: ROUTES.register,
				icon: <PersonAddIcon />,
				group: 'Account',
			},
			{
				id: 'goLogin',
				name: 'Login',
				route: ROUTES.login,
				active_check: ROUTES.login,
				icon: <LoginIcon />,
				group: 'Account',
			},
			{
				id: 'doLogout',
				name: 'Logout',
				icon: <LogoutIcon />,
				group: 'Account',
				fn: async () => {
					if (typeof window !== 'undefined') {
						await axios.post(
							API_ROUTES.logout,
							undefined,
							{
								headers: {
									Authorization: `Bearer ${Auth.getToken()}`,
								},
							},
						);

						Auth.deleteAuth();

						navigate(ROUTES.home);
					}
				},
			},
		].filter(
			(f) => f.id && !exclude.includes(f.id),
		) as NHeader.ILink[];
	};

	const moreLinks = getMoreLinks(linkExclusions);

	// Shared by the tablet and burger menus so they stay identical.
	const renderMenuItems = (
		rawItems: NHeader.ILink[],
	) => {
		// Keep each group contiguous, ordered by first appearance.
		const order: string[] = [];
		rawItems.forEach((it) => {
			if (it.group && !order.includes(it.group))
				order.push(it.group);
		});
		const items = [...rawItems].sort(
			(a, b) =>
				order.indexOf(a.group || '') -
				order.indexOf(b.group || ''),
		);

		return items.map((link, index) => {
			if (!link.route && !link.fn) return null;

			const prevGroup = items[index - 1]?.group;
			const showGroup =
				!!link.group && link.group !== prevGroup;

			return (
				<React.Fragment key={link.id}>
					{showGroup ? (
						<li
							className="menu-group-label"
							role="presentation"
						>
							{link.group}
						</li>
					) : null}
					<MenuItem
						className="menu-item"
						onClick={() => toggleMobileMenu()}
					>
						<Button
							endIcon={link.icon}
							disableRipple
							className={[
								'header-mobile-btn',
								currentRoute === link.active_check
									? 'active'
									: '',
							].join(' ')}
							onClick={
								link.fn ||
								(() => {
									navigate(
										link.route || ROUTES.home,
									);
								})
							}
						>
							{link.name}
						</Button>
					</MenuItem>
				</React.Fragment>
			);
		});
	};

	const links = getLinks(linkExclusions);

	const toggleMobileMenu = (
		event?: React.MouseEvent<HTMLElement>,
	) => {
		if (userDataLoading) return;
		setMobileMenuAnchor((state) =>
			state ? null : event?.currentTarget || null,
		);
	};

	// const { data: repPinnedData } = useWatchStorage(
	//	{
	//		keys: ['rep-pinned'],
	//		type: 'local',
	//		withData: true,
	//	},
	// );

	// const toggleRepPin = () => {
	//	const pinned =
	//		localStorage.getItem('rep-pinned');
	//	if (pinned) {
	//		localStorageRemove('rep-pinned');
	//	} else {
	//		localStorageSet('rep-pinned', 'true');
	//	}
	// };

	React.useEffect(() => {
		if (location.pathname) {
			setCurrentRoute(location.pathname);
		}
	}, [location.pathname]);

	React.useEffect(() => {
		const scroller = document.getElementById(
			'content-scroller',
		);
		if (!scroller) return undefined;

		// Hysteresis: collapse only past CONDENSE_AT, expand only below
		// EXPAND_AT. A single threshold makes the header flicker while the
		// scroll position hovers around it.
		const CONDENSE_AT = 120;
		const EXPAND_AT = 40;

		const onScroll = () => {
			const y = scroller.scrollTop;
			setCondensed((prev) => {
				if (!prev && y > CONDENSE_AT) return true;
				if (prev && y < EXPAND_AT) return false;
				return prev;
			});
		};

		onScroll();
		scroller.addEventListener(
			'scroll',
			onScroll,
			{
				passive: true,
			},
		);

		return () =>
			scroller.removeEventListener(
				'scroll',
				onScroll,
			);
	}, []);

	return (
		<HeaderStyle
			id="root-header"
			$condensed={condensed}
		>
			{/* {authed && userData ? (
				<div
					className={classes(
						'rep-data',
						repPinnedData['rep-pinned'] === 'true'
							? 'rep-pinned'
							: '',
					)}
				>
					<div className="rep-data-handle">
						<DragHandleIcon
							onClick={toggleRepPin}
						/>
					</div>
					<table className="rep-data-table">
						<tbody>
							<tr>
								<td>RP</td>
								<td>{user?.rp || 0}</td>
							</tr>
							<tr>
								<td>FP</td>
								<td>{user?.points || 0}</td>
							</tr>
						</tbody>
					</table>
				</div>
			) : null} */}
			<div className="header-brand-row">
				<Link
					to={ROUTES.home}
					className="header-brand"
					aria-label="Femboy Hotline"
				>
					<img
						alt="Femboy Hotline"
						className="header-brand-icon"
						src="/favicon.png"
					/>
					<span className="header-brand-title">
						Femboy Hotline
					</span>
				</Link>
			</div>

			<div className="header-controls-row">
				<span className="call-text">
					<span className="call-text-label">Call us today!</span>
					<a className="fake-link" href={`tel:${PHONE_NUMBER}`}>
						{PHONE_NUMBER}
					</a>
				</span>
				<div className="header-controls-right">
					{isTablet ? (
						<>
								<div className="mobile-menu">
									{user ? <NotifMenu /> : null}
									<IconButton
										id="mobile-menu"
										onClick={toggleMobileMenu}
									>
										{user || userDataLoading ? (
											<Badge
												overlap="circular"
												anchorOrigin={{
													vertical: 'bottom',
													horizontal: 'right',
												}}
												badgeContent={
													<MenuIcon
														className="menu-icon-on-avatar"
														sx={{
															fill: theme?.palette
																?.text?.primary,
															padding: '3px',
															height: '18px',
															width: '18px',
														}}
													/>
												}
											>
												{userDataLoading ? (
													<Skeleton
														variant="circular"
														width={40}
														height={40}
													/>
					) : (
						<div className="header-desktop">
														<Avatar
															alt={user.username}
															src={getUserPicture(user)}
														/>
													)}
												</Badge>
											) : (
												<MenuIcon
													sx={{
														fill: theme?.palette?.text
															?.primary,
													}}
												/>
											)}
										</IconButton>
										<MenuStyle
											disablePortal
											anchorOrigin={{
												horizontal: 'right',
												vertical: 'bottom',
											}}
											transformOrigin={{
												horizontal: 'right',
												vertical: 'top',
											}}
											MenuListProps={{
												'aria-labelledby':
													'mobile-menu',
											}}
											anchorEl={mobileMenuAnchor}
											open={!!mobileMenuAnchor}
											onClose={() => toggleMobileMenu()}
											// PaperProps={{
											//  style: {
											//    maxHeight: ITEM_HEIGHT * 4.5,
											//    width: "20ch",
											//  },
											// }}
										>
											{renderMenuItems([
												...links,
												...moreLinks,
											])}
										</MenuStyle>
									</div>
					
							</>
						) : (
									<div className="header-buttons">
										{links.map((link) =>
											link.route || link.fn ? (
												link.route ? (
													<Link
														key={link.id}
														to={link.route}
													>
														<Button
															startIcon={link.icon}
															disableRipple
															className={[
																'header-btn',
																currentRoute ===
																link.active_check
																	? 'active'
																	: '',
															].join(' ')}
														>
															{link.name}
														</Button>
													</Link>
												) : (
													<Button
														startIcon={link.icon}
														disableRipple
														className={[
															'header-btn',
															currentRoute ===
															link.active_check
																? 'active'
																: '',
														].join(' ')}
														onClick={link.fn}
													>
														{link.name}
													</Button>
												)
											) : null,
										)}
									</div>
									{user ? <NotifMenu /> : null}
									<div className="burger-menu">
										<IconButton
											id="burger-menu"
											onClick={toggleMobileMenu}
										>
											{user || userDataLoading ? (
												<Badge
													overlap="circular"
													anchorOrigin={{
														vertical: 'bottom',
														horizontal: 'right',
													}}
													badgeContent={
														<MenuIcon
															className="menu-icon-on-avatar"
															sx={{
																fill: theme?.palette
																	?.text?.primary,
																padding: '3px',
																height: '18px',
																width: '18px',
															}}
														/>
													}
												>
													{userDataLoading ? (
														<Skeleton
															variant="circular"
															width={40}
															height={40}
														/>
													) : (
														<Avatar
															alt={user.username}
															src={getUserPicture(user)}
														/>
													)}
												</Badge>
											) : (
												<MenuIcon
													sx={{
														fill: theme?.palette?.text
															?.primary,
													}}
												/>
											)}
										</IconButton>
										<MenuStyle
											disablePortal
											anchorOrigin={{
												horizontal: 'right',
												vertical: 'bottom',
											}}
											transformOrigin={{
												horizontal: 'right',
												vertical: 'top',
											}}
											MenuListProps={{
												'aria-labelledby':
													'burger-menu',
											}}
											anchorEl={mobileMenuAnchor}
											open={!!mobileMenuAnchor}
											onClose={() => toggleMobileMenu()}
										>
											{renderMenuItems(moreLinks)}
										</MenuStyle>
									</div>
						</div>
					)}
				</div>
			</div>
		</HeaderStyle>
	);
};

export { Header };

export namespace NHeader {
	export interface ILink {
		id: string;
		name: string;
		route?: string;
		active_check?: string;
		icon?: JSX.Element;
		fn?: () => any;
		/** Section label rendered above this item in the dropdown. */
		group?: string;
	}
}

const MenuStyle = styled(Menu)`
	.MuiPaper-root {
		background-color: ${({ theme }) =>
			theme?.palette?.background_2?.default};
		min-width: 100px;
		max-height: 300px;
		> ul {
			> li {
				justify-content: flex-end;
			}
		}
	}
	::-webkit-scrollbar-thumb {
		background-color: ${({ theme }) =>
			theme?.palette?.primary?.main};
	}
`;

const HeaderStyle = styled.div<{
	$condensed: boolean;
}>`
	max-width: 100%;
	box-shadow: 0 0 5px var(--c-p);
	background-color: ${({ theme }) =>
		theme?.palette?.background?.default};
	border-top: 4px solid
		${({ theme }) =>
			theme?.palette?.primary?.dark};
	position: sticky;
	min-height: auto;
	top: 0;
	z-index: 999;
	display: flex;
	flex-direction: row;
	flex-wrap: nowrap;
	min-width: 0;
	padding: 10px 20px;

	.rep-data {
		border-radius: 0 0 0 10px;
		position: absolute;
		right: 0;
		top: 100%;
		min-width: 50px;
		min-height: 20px;
		background-color: ${({ theme }) =>
			theme?.palette?.background?.default};
		padding: 5px 10px;
		padding-left: 0;
		font-size: 12px;
		display: flex;
		transform: translateX(calc(100% - 24px));
		transition: transform 0.1s ease-in-out;

		&:hover,
		&.rep-pinned {
			transform: translateX(0);
		}

		&.rep-pinned {
			.rep-data-handle {
				color: ${({ theme }) =>
					theme?.palette?.primary?.main};
			}
		}

		.rep-data-handle {
			display: flex;
			align-items: center;
			cursor: pointer;
			:hover {
				color: ${({ theme }) =>
					theme?.palette?.primary?.dark};
			}
			> * {
				transform: rotate(90deg);
			}
		}

		.rep-data-table {
			tr {
				> td:first-child {
					font-weight: 700;
					padding-right: 5px;
				}
			}
		}
	}

	a {
		text-decoration: none;
	}

	.menu-group-label {
		padding: 8px 16px 4px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-align: right;
		list-style: none;
		color: ${({ theme }) =>
			theme?.palette?.text?.secondary};

		&:not(:first-child) {
			margin-top: 4px;
			border-top: 1px solid
				${({ theme }) =>
					theme?.palette?.text?.secondary}33;
		}
	}

	.menu-item {
		padding: 0;
		text-align: right;
		> button,
		> a {
			padding: 6px 16px;
		}
		> * {
			justify-content: flex-end;
			width: 100%;
			height: 100%;
		}
	}

	.menu-icon-on-avatar {
		background-color: ${({ theme }) =>
			theme?.palette?.background?.default};
		border-radius: 50%;
	}

	.header-btn {
		padding: 15px 16px;
		background-color: transparent;
		border-bottom: 3px solid
			${({ theme }) =>
				theme?.palette?.text?.secondary};
		&:hover {
			border-color: ${({ theme }) =>
				theme?.palette?.primary?.light};
			color: ${({ theme }) =>
				theme?.palette?.primary?.light};
		}
		&.active {
			color: ${({ theme }) =>
				theme?.palette?.primary?.main};
			border-color: ${({ theme }) =>
				theme?.palette?.primary?.main};
		}
		border-radius: 0;
		color: ${({ theme }) =>
			theme?.palette?.text?.primary};
	}

	.header-mobile-btn {
		text-align: right;
		font-size: 14px;
		color: ${({ theme }) =>
			theme?.palette?.text?.primary};
		background-color: transparent !important;
		&.active {
			color: ${({ theme }) =>
				theme?.palette?.primary?.main};
		}
	}

	.container {
		height: 100%;
		display: flex;
		align-items: center;
		flex-direction: row;
		position: relative;
		.icon {
			max-width: 100%;
			height: 45px;
			margin-right: 20px;
		}
		.tab-main {
			line-height: 60px;
			font-size: 30px;
		}
		.menu-info {
			font-size: 14px;
			margin-left: 30px;
			.call-text {
				> span {
					&:not(:last-child) {
						margin-right: 10px;
					}
				}
			}
		}
		.container-parts {
			display: flex;
			column-gap: 15px;
			align-items: center;
			text-decoration: none;
			.header-buttons {
				//
			}
		}

		/* Brand link: horizontal on desktop. The gap is owned by column-gap
		   only — the icon's old margin-right would double it. */
		.header-brand {
			display: flex;
			align-items: center;
			column-gap: 15px;
			text-decoration: none;
			overflow: hidden;

			.icon {
				margin-right: 0;
			}
		}
	}

	.container-right {
		margin-left: auto;
		/*button:not(:last-child) {
			margin-right: 15px;
		}*/
	}

	.burger-menu {
		.MuiButtonBase-root {
			margin: 0 !important;
		}
	}

	${HEADER_COLLAPSE_QUERY_MQ} {
		flex-direction: column;
		transition:
			padding 0.2s ease,
			box-shadow 0.2s ease;

		/* --- Mobile-only: brand is centred and stacked; when condensed it is
		   unmounted entirely (see markup), so no collapse styles are needed. --- */
		.header-brand {
			justify-content: center;
			width: 100%;
		}

		.header-brand-compact {
			display: flex;
			align-items: center;
			justify-content: flex-start;
			width: auto;
			flex: 0 0 auto;

			.icon {
				margin: 0 !important;
				height: 40px;
			}
		}

		/* Condensed: compact logo and phone block share one row, starting at the
		   left edge. width:100% keeps the right-side controls from pushing the
		   row inward. */
		${({ $condensed }) =>
			$condensed &&
			`
		.container.container-left {
				flex-direction: row;
				align-items: center;
				justify-content: flex-start;
				column-gap: 12px;
				width: 100%;
				.menu-info {
					align-self: center;
					flex-direction: row;
					white-space: nowrap;
				}
			}
		`}

		.container {
			flex-direction: column;
			.container-parts {
				width: 100%;
				display: flex;
				flex-direction: column;
				align-items: center;
				text-align: center;
				.icon {
					margin: 0 !important;
				}
			}
			.menu-info {
				flex-direction: row;
				justify-content: center;
				width: 100%;
				margin: 0 !important;
				.call-text {
					display: flex;
					flex-direction: column;
					> span {
						margin: 0 !important;
					}
				}
				.mobile-menu {
					margin-left: auto;
				}
			}
		}
	}

	/* Below this width the mobile layout takes over, so this rule must not
	   apply there — it would stack the phone block on its own left-aligned row
	   underneath the centred brand. */
	@media only screen and (min-width: ${HEADER_COLLAPSE_BREAKPOINT +
		1}px) and (max-width: 1366px) {
		.container.container-left {
			flex-direction: column;
			.menu-info {
				margin: 0;
				align-self: flex-start;
			}
		}
	}
`;
