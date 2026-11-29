import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { UserRole } from '../types/auth';
import { useAuth } from '../context/AuthContext';

export function getHomePathForRole(role: UserRole): string {
  return role === 'TEACHER' ? '/teacher' : '/student';
}

interface RequireAuthProps {
  allowedRoles?: UserRole[];
}

export const RequireAuth: React.FC<RequireAuthProps> = ({ allowedRoles }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/"
        replace
        state={{
          requireAuth: true,
          from: `${location.pathname}${location.search}`,
        }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  return <Outlet />;
};

export const TeacherWorkspaceLayout: React.FC = () => (
  <div className="min-h-[calc(100vh-68px)] bg-[#F4F1EA] py-6 pb-16">
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
      <Outlet />
    </div>
  </div>
);
