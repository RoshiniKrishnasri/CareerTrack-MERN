import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../contexts/useAuth';

const ProtectedRoute = ({ role }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading portal...
      </div>
    );
  }
  if (!user) return <Navigate to="/portal" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'recruiter' ? '/recruiter' : '/applicant'} replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;
