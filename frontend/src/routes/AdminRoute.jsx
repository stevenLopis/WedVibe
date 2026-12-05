import { Navigate, Outlet } from 'react-router-dom';

export default function AdminRoute() {
  const adminToken = localStorage.getItem('wedvibe_admin_token');
  if (!adminToken) {
    return <Navigate to="/admin/login" replace />;
  }
  return <Outlet />;
}
