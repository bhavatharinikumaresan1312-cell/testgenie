import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Skeleton } from '../components/ui/index'

interface Props {
  children: React.ReactNode
}

export default function ProtectedRoute({ children }: Props) {
  const { user, initialized } = useAuth()
  const location = useLocation()

  // Wait for session restore before deciding
  if (!initialized) {
    return (
      <div className="flex-1 p-10 space-y-4">
        <Skeleton className="h-10 w-64 rounded-2xl" />
        <Skeleton className="h-4 w-48 rounded-xl" />
        <div className="grid grid-cols-3 gap-6 mt-8">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  // Redirect from landing to dashboard when already logged in handled in LandingPage

  return <>{children}</>
}
