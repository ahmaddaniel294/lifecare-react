import type { ReactNode } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function TechnicianLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute allowedRoles={['technician']}>{children}</ProtectedRoute>;
}
