import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Login } from '@/app/components/Login';
import { WavyBackground } from '@/app/components/WavyBackground';
import * as api from '@/app/api';
import { getToken } from '@/app/session';
import type { User } from '@/app/api';

// Loaded on demand so the login screen does not download the charting library.
const Dashboard = lazy(() =>
  import('@/app/components/Dashboard').then((module) => ({ default: module.Dashboard })),
);

type AuthState =
  | { status: 'loading' }
  | { status: 'anonymous'; notice?: string }
  | { status: 'authenticated'; user: User };

export default function App() {
  const [auth, setAuth] = useState<AuthState>(() =>
    getToken() ? { status: 'loading' } : { status: 'anonymous' },
  );

  useEffect(() => {
    api.setUnauthorizedListener(() => {
      setAuth({ status: 'anonymous', notice: 'Sua sessão expirou. Entre novamente.' });
    });
    return () => api.setUnauthorizedListener(null);
  }, []);

  // Restore the session from a stored token on page load.
  useEffect(() => {
    if (auth.status !== 'loading') return;
    let cancelled = false;
    api
      .getCurrentUser()
      .then((user) => {
        if (!cancelled) setAuth({ status: 'authenticated', user });
      })
      .catch(() => {
        if (!cancelled) setAuth({ status: 'anonymous' });
      });
    return () => {
      cancelled = true;
    };
  }, [auth.status]);

  const handleLogin = useCallback(async (email: string, password: string) => {
    const user = await api.login(email, password);
    setAuth({ status: 'authenticated', user });
  }, []);

  const handleRegister = useCallback(async (name: string, email: string, password: string) => {
    const user = await api.register(name, email, password);
    setAuth({ status: 'authenticated', user });
  }, []);

  const handleLogout = useCallback(() => {
    api.logout();
    setAuth({ status: 'anonymous' });
  }, []);

  const loadingScreen = (
    <div className="min-h-screen flex items-center justify-center relative" role="status">
      <WavyBackground />
      <Loader2 className="w-8 h-8 text-blue-300 animate-spin" aria-hidden="true" />
      <span className="sr-only">Carregando…</span>
    </div>
  );

  if (auth.status === 'loading') return loadingScreen;

  if (auth.status === 'anonymous') {
    return <Login onLogin={handleLogin} onRegister={handleRegister} notice={auth.notice} />;
  }

  return (
    <Suspense fallback={loadingScreen}>
      <Dashboard user={auth.user} onLogout={handleLogout} />
    </Suspense>
  );
}
