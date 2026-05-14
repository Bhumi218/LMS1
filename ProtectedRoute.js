import { useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import AuthContext from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, authReady } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (authReady && !user) {
      router.replace('/login');
    }
  }, [authReady, router, user]);

  if (!authReady || !user) {
    return null;
  }

  return children;
}
