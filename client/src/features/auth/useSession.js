import { useEffect, useState } from 'react';
import { SESSION_EXPIRED_EVENT, sessionStore } from '../../api/client.js';

export function useSession() {
  const [session, setSession] = useState(sessionStore.read);

  function logIn(newSession) {
    sessionStore.save(newSession);
    setSession(newSession);
  }

  function logOut() {
    sessionStore.clear();
    setSession(null);
  }

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, logOut);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logOut);
  }, []);

  return { session, logIn, logOut };
}
