import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { FullPageLoading } from './FullPageLoading';

export function PublicOnlyRoute() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return <FullPageLoading label="Loading..." />;
  }

  if (session) {
    return <Navigate to="/transactions" replace />;
  }

  return <Outlet />;
}
