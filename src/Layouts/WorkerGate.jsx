import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../Store/authStore';

// Karigar pages open only for a logged in karigar
const WorkerGate = () => {
  const isWorker = useAuthStore((state) => state.isAuthenticated && state.user?.role === 'worker');
  return isWorker ? <Outlet /> : <Navigate to="/worker/login" replace />;
};

export default WorkerGate;
