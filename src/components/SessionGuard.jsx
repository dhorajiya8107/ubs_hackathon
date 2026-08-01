'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useHydrated, useSession } from '@/lib/auth';

const PUBLIC_ROUTES = new Set(['/login']);

/**
 * Sends anyone without a session to the login page.
 *
 * The session lives in localStorage, which the server render cannot see, so the
 * first paint always looks signed-out. Redirecting on that pass would bounce a
 * signed-in user to /login on every hard refresh — hence the `mounted` gate:
 * decide only once the client has actually read the store.
 */
export default function SessionGuard({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useSession();
  const mounted = useHydrated();

  const isPublic = PUBLIC_ROUTES.has(pathname);

  useEffect(() => {
    if (!mounted) return;
    if (!user && !isPublic) router.replace('/login');
    if (user && isPublic) router.replace('/implementation');
  }, [mounted, user, isPublic, router]);

  // Hold the frame rather than flashing the app to someone who is about to be
  // redirected out of it.
  if (!mounted) return null;
  if (!user && !isPublic) return null;

  return children;
}
