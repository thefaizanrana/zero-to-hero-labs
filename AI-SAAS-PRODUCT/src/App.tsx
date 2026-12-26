import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { DashboardPage } from './app/routes/DashboardPage'
import { ModulePage } from './app/routes/ModulePage'
import { OnboardingPage } from './app/routes/OnboardingPage'
import { AuthProvider } from './app/providers/AuthProvider'
import { OrganizationProvider } from './app/providers/OrganizationProvider'
import {
  CreateAccountPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  SignInPage,
  VerifyEmailPage,
} from './app/routes/auth/AuthPages'
import { Sidebar } from './components/layout/Sidebar'
import { Topbar } from './components/layout/Topbar'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { PublicOnlyRoute } from './components/auth/PublicOnlyRoute'
import { OrganizationGuard } from './components/auth/OrganizationGuard'
import { DocumentsPage } from './modules/documents/DocumentsPage'
import { DocumentReviewPage } from './modules/documents/DocumentReviewPage'
import { AssistantPage } from './modules/assistant/AssistantPage'
import { WorkspacePage } from './app/routes/WorkspacePage'

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <BrowserRouter>
      <AuthProvider>
        <OrganizationProvider>
          <Routes>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/sign-in" element={<SignInPage />} />
              <Route path="/create-account" element={<CreateAccountPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<OrganizationGuard />}>
                <Route
                  path="*"
                  element={
                    <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
                      <div className="flex">
                        <Sidebar
                          collapsed={sidebarCollapsed}
                          mobileOpen={mobileMenuOpen}
                          onCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
                          onMobileClose={() => setMobileMenuOpen(false)}
                        />
                        <div className="min-w-0 flex-1">
                          <Topbar onMenuOpen={() => setMobileMenuOpen(true)} />
                          <main>
                            <Routes>
                              <Route path="/" element={<DashboardPage />} />
                              <Route path="/documents" element={<DocumentsPage />} />
                              <Route path="/documents/:documentId/review" element={<DocumentReviewPage />} />
                              <Route path="/finance" element={<WorkspacePage />} />
                              <Route path="/analytics" element={<WorkspacePage />} />
                              <Route path="/assistant" element={<AssistantPage />} />
                              <Route path="/automations" element={<WorkspacePage />} />
                              <Route path="/integrations" element={<WorkspacePage />} />
                              <Route path="/settings" element={<WorkspacePage />} />
                              <Route path="/customers" element={<WorkspacePage />} />
                              <Route path="/suppliers" element={<WorkspacePage />} />
                              <Route path="/team" element={<WorkspacePage />} />
                              <Route path="/billing" element={<WorkspacePage />} />
                              <Route path="/security" element={<WorkspacePage />} />
                              <Route path="*" element={<ModulePage />} />
                            </Routes>
                          </main>
                        </div>
                      </div>
                    </div>
                  }
                />
              </Route>
            </Route>
          </Routes>
        </OrganizationProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
