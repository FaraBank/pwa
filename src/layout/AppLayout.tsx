import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import DashboardIcon from '@mui/icons-material/Dashboard'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import PersonIcon from '@mui/icons-material/Person'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Toolbar from '@mui/material/Toolbar'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useLocation } from 'react-router'
import { signOut } from '../auth/session'
import { ColorModeButton } from './ColorModeButton'
import { LanguageMenu } from './LanguageMenu'

const drawerWidth = 240

const navItems = [
	{ to: '/', label: 'nav.dashboard', icon: <DashboardIcon /> },
	{ to: '/banks', label: 'nav.banks', icon: <AccountBalanceIcon /> },
	{ to: '/profile', label: 'nav.profile', icon: <PersonIcon /> },
] as const

export function AppLayout() {
	const { t } = useTranslation()
	const { pathname } = useLocation()
	const isCurrent = (to: string) => pathname === to || (to !== '/' && pathname.startsWith(`${to}/`))
	const isDesktop = useMediaQuery((theme) => theme.breakpoints.up('md'))
	const [menuOpen, setMenuOpen] = useState(false)

	return (
		<Box sx={{ display: 'flex', minHeight: '100dvh' }}>
			<AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
				<Toolbar>
					{!isDesktop && (
						<IconButton
							color="inherit"
							edge="start"
							aria-label={t('app.openMenu')}
							aria-expanded={menuOpen}
							onClick={() => setMenuOpen((open) => !open)}
							sx={{ mr: 1 }}
						>
							<MenuIcon />
						</IconButton>
					)}
					<Typography variant="h6" component="span" noWrap sx={{ flexGrow: 1 }}>
						{t('app.name')}
					</Typography>
					<LanguageMenu />
					<ColorModeButton />
					<Tooltip title={t('auth.signOut')}>
						<IconButton color="inherit" edge="end" aria-label={t('auth.signOut')} onClick={() => void signOut()}>
							<LogoutIcon />
						</IconButton>
					</Tooltip>
				</Toolbar>
			</AppBar>

			<Drawer
				variant={isDesktop ? 'permanent' : 'temporary'}
				open={isDesktop || menuOpen}
				onClose={() => setMenuOpen(false)}
				sx={{ width: { md: drawerWidth }, flexShrink: 0, '& .MuiDrawer-paper': { width: drawerWidth } }}
			>
				<Toolbar />
				<List component="nav">
					{navItems.map(({ to, label, icon }) => (
						<ListItemButton
							key={to}
							component={Link}
							to={to}
							selected={isCurrent(to)}
							aria-current={isCurrent(to) ? 'page' : undefined}
							onClick={() => setMenuOpen(false)}
						>
							<ListItemIcon>{icon}</ListItemIcon>
							<ListItemText primary={t(label)} />
						</ListItemButton>
					))}
				</List>
			</Drawer>

			<Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
				<Toolbar />
				<Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
					<Outlet />
				</Container>
			</Box>
		</Box>
	)
}
