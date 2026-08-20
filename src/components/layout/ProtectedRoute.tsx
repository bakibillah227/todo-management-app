import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Check } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  fallback,
}) => {
  const { isAuthenticated, loading } = useAuth();

  // 1. Polished Minimal Editorial Loading Skeleton while verifying token
  if (loading) {
    return (
      <div
        id="protected-route-loading-skeleton"
        className="min-h-screen bg-[#FBFBFA] flex flex-col items-center justify-center p-6 text-neutral-900 selection:bg-neutral-900 selection:text-white"
      >
        <div className="max-w-sm w-full flex flex-col items-center text-center space-y-4">
          {/* Minimalist Logo Glyph */}
          <div className="w-10 h-10 bg-neutral-900 text-white rounded-lg flex items-center justify-center shadow-xs animate-pulse">
            <Check className="w-5 h-5 stroke-[2.5]" />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-medium text-neutral-900 tracking-tight">
              Loading TaskFlow
            </h3>
            <p className="text-xs text-neutral-500 font-normal">
              Restoring your workspace session...
            </p>
          </div>

          {/* Minimal Skeleton container */}
          <div className="w-full bg-white rounded-xl p-5 border border-neutral-200/80 space-y-3 shadow-2xs mt-4">
            <div className="flex items-center justify-between">
              <div className="h-3 w-28 bg-neutral-100 rounded animate-pulse" />
              <div className="h-3 w-10 bg-neutral-100 rounded animate-pulse" />
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-8 w-full bg-neutral-50 rounded-lg border border-neutral-100 animate-pulse" />
              <div className="h-8 w-full bg-neutral-50 rounded-lg border border-neutral-100 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated: Render fallback or redirect trigger
  if (!isAuthenticated) {
    return fallback ? <>{fallback}</> : null;
  }

  // 3. Authenticated: Render protected dashboard children
  return <>{children}</>;
};

export default ProtectedRoute;
