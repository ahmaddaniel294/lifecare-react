'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import LoadingState from '@/components/LoadingState';
import type { Role } from '@/lib/types';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: Role[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const roleAllowed =
    !allowedRoles || allowedRoles.length === 0 || (!!user && allowedRoles.includes(user.role));

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!roleAllowed) {
      router.replace('/dashboard');
    }
  }, [loading, user, roleAllowed, router, pathname]);

  if (loading || !user) {
    return <LoadingState label="Memeriksa sesi..." fullPage />;
  }

  if (!roleAllowed) {
    return <LoadingState label="Mengalihkan..." fullPage />;
  }

  return <>{children}</>;
}
