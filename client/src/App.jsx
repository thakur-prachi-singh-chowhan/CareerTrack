import { useCallback, useEffect, useState } from 'react'
import { AuthProvider } from './auth/AuthContext'
import { useAuth } from './auth/useAuth'
import AuthForm from './components/AuthForm'
import ApplicationDetailPage from './pages/ApplicationDetailPage'
import ApplicationFormPage from './pages/ApplicationFormPage'
import ApplicationsPage from './pages/ApplicationsPage'
import DashboardPage from './pages/DashboardPage'
import './App.css'

const routeTitles = {
  '/login': 'Sign in',
  '/register': 'Create your account',
  '/dashboard': 'Dashboard',
  '/applications': 'Applications',
}

function resolveRoute(pathname) {
  if (routeTitles[pathname]) return { path: pathname }
  if (pathname === '/applications/new') {
    return { path: pathname, type: 'create' }
  }

  const editMatch = pathname.match(/^\/applications\/([^/]+)\/edit$/)
  if (editMatch) {
    return { path: pathname, type: 'edit', id: editMatch[1] }
  }

  const detailMatch = pathname.match(/^\/applications\/([^/]+)$/)
  if (detailMatch) {
    return { path: pathname, type: 'detail', id: detailMatch[1] }
  }

  return null
}

function CareerTrackApp() {
  const [pathname, setPathname] = useState(window.location.pathname)
  const [authError, setAuthError] = useState('')
  const {
    user,
    isLoading,
    bootstrapError,
    login,
    registerAndLogin,
    logout,
    token,
  } = useAuth()
  const routeInfo = resolveRoute(pathname)
  const route = routeInfo?.path ?? '/login'
  const isProtectedRoute = route === '/dashboard' || route.startsWith('/applications')

  const navigate = useCallback((path, replace = false) => {
    if (replace) {
      window.history.replaceState({}, '', path)
    } else {
      window.history.pushState({}, '', path)
    }
    setPathname(path)
    setAuthError('')
  }, [])

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (!routeInfo) {
      navigate('/login', true)
      return
    }
    if (!isLoading && isProtectedRoute && !user) {
      navigate('/login', true)
    } else if (!isLoading && user && (route === '/login' || route === '/register')) {
      navigate('/dashboard', true)
    }
  }, [isLoading, isProtectedRoute, navigate, pathname, route, routeInfo, user])

  function navigateFromLink(event, path) {
    event.preventDefault()
    navigate(path)
  }

  function routeLink(path, label) {
    return (
      <a href={path} onClick={(event) => navigateFromLink(event, path)}>
        {label}
      </a>
    )
  }

  async function handleAuthSubmit(credentials) {
    setAuthError('')
    try {
      if (route === '/register') {
        await registerAndLogin(credentials)
      } else {
        await login(credentials)
      }
      navigate('/dashboard', true)
    } catch (error) {
      setAuthError(error.message || 'Unable to authenticate. Please try again.')
    }
  }

  function handleLogout() {
    logout()
    navigate('/login', true)
  }

  let pageContent
  if (isLoading) {
    pageContent = <p role="status">Checking your session...</p>
  } else if (isProtectedRoute && !user) {
    pageContent = <p role="status">Redirecting to sign in...</p>
  } else if (route === '/login' || route === '/register') {
    pageContent = (
      <>
        {bootstrapError && <p role="alert">{bootstrapError}</p>}
        <AuthForm
          key={route}
          mode={route === '/register' ? 'register' : 'login'}
          error={authError}
          onSubmit={handleAuthSubmit}
          switchLink={
            route === '/register' ? (
              <>Already registered? {routeLink('/login', 'Sign in')}</>
            ) : (
              <>New to CareerTrack? {routeLink('/register', 'Create an account')}</>
            )
          }
        />
      </>
    )
  } else if (route === '/dashboard') {
    pageContent = (
      <DashboardPage onNavigate={navigate} token={token} userName={user.name} />
    )
  } else if (route === '/applications') {
    pageContent = <ApplicationsPage onNavigate={navigate} token={token} />
  } else if (routeInfo?.type === 'create' || routeInfo?.type === 'edit') {
    pageContent = (
      <ApplicationFormPage
        id={routeInfo.id}
        mode={routeInfo.type}
        onNavigate={navigate}
        token={token}
      />
    )
  } else if (routeInfo?.type === 'detail') {
    pageContent = (
      <ApplicationDetailPage
        id={routeInfo.id}
        onNavigate={navigate}
        token={token}
      />
    )
  } else {
    pageContent = <p role="status">Redirecting...</p>
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <a
          className="app-brand"
          href={user ? '/dashboard' : '/login'}
          onClick={(event) => navigateFromLink(event, user ? '/dashboard' : '/login')}
        >
          CareerTrack
        </a>
        <nav aria-label="Main navigation">
          {user ? (
            <>
              {routeLink('/dashboard', 'Dashboard')}
              {routeLink('/applications', 'Applications')}
              <button onClick={handleLogout} type="button">Sign out</button>
            </>
          ) : (
            <>
              {routeLink('/login', 'Sign in')}
              {routeLink('/register', 'Create account')}
            </>
          )}
        </nav>
      </header>
      <main className="app-content">{pageContent}</main>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <CareerTrackApp />
    </AuthProvider>
  )
}

export default App
