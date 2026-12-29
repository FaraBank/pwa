import { BrowserRouter, Route, Routes } from 'react-router'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAuth } from './auth/RequireAuth'
import { BankAccountFormPage } from './banks/BankAccountFormPage'
import { BankAccountsPage } from './banks/BankAccountsPage'
import { AppLayout } from './layout/AppLayout'
import { AuthCallbackPage } from './pages/AuthCallbackPage'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { AppThemeProvider } from './theme/AppThemeProvider'

export function App() {
	return (
		<AppThemeProvider>
			<AuthProvider>
				<BrowserRouter>
					<Routes>
						<Route path="/login" element={<LoginPage />} />
						<Route path="/auth/callback" element={<AuthCallbackPage />} />
						<Route element={<RequireAuth />}>
							<Route element={<AppLayout />}>
								<Route index element={<DashboardPage />} />
								<Route path="banks" element={<BankAccountsPage />} />
								<Route path="banks/new" element={<BankAccountFormPage key="new" />} />
								<Route path="banks/:globalId" element={<BankAccountFormPage key="edit" />} />
								<Route path="profile" element={<ProfilePage />} />
							</Route>
						</Route>
						<Route path="*" element={<NotFoundPage />} />
					</Routes>
				</BrowserRouter>
			</AuthProvider>
		</AppThemeProvider>
	)
}
