'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import LoadingState from '@/components/LoadingState';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { Role } from '@/lib/types';

const dashboardByRole: Record<Role, string> = {
  admin: '/admin/dashboard',
  technician: '/technician/dashboard',
  customer: '/customer/dashboard',
};

function DashboardRedirect() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace(dashboardByRole[user.role] ?? '/customer/dashboard');
  }, [user, router]);

  return <LoadingState label="Mengalihkan ke dashboard..." fullPage />;
}

export default function DashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'technician', 'customer']}>
      <DashboardRedirect />
    </ProtectedRoute>
  );
}
