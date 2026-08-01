'use client';

import { useCallback, useEffect, useReducer } from 'react';

const PREFIX = 'sw.theme';
const validTheme = (value) => value === 'dark' ? 'dark' : 'light';
const keyFor = (userId) => `${PREFIX}.${userId || 'guest'}`;

/** A browser-local preference scoped to the signed-in user. */
export function useUserTheme(userId) {
  const [, refresh] = useReducer((value) => value + 1, 0);
  let theme = 'light';
  if (typeof window !== 'undefined') {
    try { theme = validTheme(window.localStorage.getItem(keyFor(userId))); } catch {}
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    const next = validTheme(nextTheme);
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try { window.localStorage.setItem(keyFor(userId), next); } catch {}
    refresh();
  }, [userId]);

  return { theme, setTheme, isDark: theme === 'dark' };
}
