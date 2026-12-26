import { AuthPage } from './features/auth/AuthPage.jsx';
import { useSession } from './features/auth/useSession.js';
import { Dashboard } from './features/dashboard/Dashboard.jsx';

export function App() {
  const { session, logIn, logOut } = useSession();

  if (!session) {
    return <AuthPage onLogin={logIn} />;
  }

  return <Dashboard user={session.user} onLogout={logOut} />;
}
