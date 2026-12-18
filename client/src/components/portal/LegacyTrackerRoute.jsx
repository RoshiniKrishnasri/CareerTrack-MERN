import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../contexts/useAuth';

const LegacyTrackerRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Loading CareerTrack...
      </div>
    );
  }

  if (user) {
    return <Navigate to={user.role === 'recruiter' ? '/recruiter' : '/applicant'} replace />;
  }

  return <Outlet />;
};

export default LegacyTrackerRoute;
