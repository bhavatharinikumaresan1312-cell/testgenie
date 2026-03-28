import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import LandingPage from './pages/LandingPage'
import { Skeleton } from './components/ui/index'
import type { GenerateResponse } from './types'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string ?? ''

const HomePage = lazy(() => import('./pages/HomePage'))
const GeneratorPage = lazy(() => import('./pages/GeneratorPage'))
const CodeGeneratorPage = lazy(() => import('./pages/generators/CodeGeneratorPage'))
const ApiGeneratorPage = lazy(() => import('./pages/generators/ApiGeneratorPage'))
const UserStoryGeneratorPage = lazy(() => import('./pages/generators/UserStoryGeneratorPage'))
const PseudocodeGeneratorPage = lazy(() => import('./pages/generators/PseudocodeGeneratorPage'))
const UiTestGeneratorPage = lazy(() => import('./pages/generators/UiTestGeneratorPage'))
const ProjectPage = lazy(() => import('./pages/ProjectPage'))
const DemoPage = lazy(() => import('./pages/DemoPage'))
const HistoryPage = lazy(() => import('./pages/HistoryPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))

function PageLoader() {
  return (
    <div className="flex-1 p-10 space-y-4">
      <Skeleton className="h-10 w-64 rounded-2xl" />
      <Skeleton className="h-4 w-48 rounded-xl" />
      <div className="grid grid-cols-3 gap-6 mt-8">
        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
      </div>
      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}
    </div>
  )
}

function AppShell() {
  const [preloadResult, setPreloadResult] = useState<GenerateResponse | null>(null)
  const [rerunInput, setRerunInput] = useState<{ type: string; content: string; language: string } | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    setPreloadResult(null)
    setRerunInput(null)
  }, [user?.id])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/*"
          element={
            <AppLayout>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/dashboard" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
                  <Route
                    path="/generator"
                    element={
                      <ProtectedRoute>
                        <GeneratorPage preloadResult={preloadResult} rerunInput={rerunInput} onRerunConsumed={() => setRerunInput(null)} />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/generate" element={<Navigate to="/generate/code" replace />} />
                  <Route
                    path="/generate/code"
                    element={
                      <ProtectedRoute>
                        <CodeGeneratorPage
                          preloadResult={preloadResult}
                          rerunInput={rerunInput?.type === 'code' ? rerunInput : null}
                          onRerunConsumed={() => setRerunInput(null)}
                        />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/generate/api" element={<ProtectedRoute><ApiGeneratorPage preloadResult={preloadResult} /></ProtectedRoute>} />
                  <Route path="/generate/user-story" element={<ProtectedRoute><UserStoryGeneratorPage preloadResult={preloadResult} /></ProtectedRoute>} />
                  <Route path="/generate/pseudocode" element={<ProtectedRoute><PseudocodeGeneratorPage preloadResult={preloadResult} /></ProtectedRoute>} />
                  <Route path="/generate/ui" element={<ProtectedRoute><UiTestGeneratorPage /></ProtectedRoute>} />
                  <Route path="/project" element={<ProtectedRoute><ProjectPage /></ProtectedRoute>} />
                  <Route path="/demo" element={<ProtectedRoute><DemoPage /></ProtectedRoute>} />
                  <Route
                    path="/history"
                    element={
                      <ProtectedRoute>
                        <HistoryPage
                          onLoadResult={setPreloadResult}
                          onRerun={(type, content, language) => setRerunInput({ type, content, language })}
                        />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </Suspense>
            </AppLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </GoogleOAuthProvider>
  )
}
