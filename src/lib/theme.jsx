'use client';

import { useCallback, useEffect, useReducer, useState } from 'react';
import { saveUserPreferences, subscribeUserPreferences } from './db';

const PREFIX = 'sw.theme';
const validTheme = (value) => value === 'dark' ? 'dark' : 'light';
const keyFor = (userId) => `${PREFIX}.${userId || 'guest'}`;

/** A browser-local preference scoped to the signed-in user. */
export function useUserTheme(userId) {
  const [, refresh] = useReducer((value) => value + 1, 0);
  const [remote, setRemote] = useState(null);
  const [syncState, setSyncState] = useState('loading');
  let theme = 'light';
  if (typeof window !== 'undefined') {
    try { theme = validTheme(window.localStorage.getItem(keyFor(userId))); } catch {}
  }
  if (remote?.userId === userId) theme = validTheme(remote.theme);

  useEffect(() => {
    if (!userId) return undefined;
    return subscribeUserPreferences(userId, (value, meta) => {
    if (value?.theme) {
      const next = validTheme(value.theme);
      window.localStorage.setItem(keyFor(userId), next);
      setRemote({ userId, theme: next });
      setSyncState(meta.source === 'firestore' ? 'synced' : 'local');
      return;
    }

    // First use after this upgrade: migrate the existing browser preference
    // into Firestore instead of replacing a user's dark choice with light.
    let existing = 'light';
    try { existing = validTheme(window.localStorage.getItem(keyFor(userId))); } catch {}
    setRemote({ userId, theme: existing });
    saveUserPreferences(userId, { theme: existing })
      .then((saved) => setSyncState(saved._stored === 'firestore' ? 'synced' : 'local'))
      .catch(() => setSyncState('local'));
    });
  }, [userId]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const setTheme = useCallback(async (nextTheme) => {
    const next = validTheme(nextTheme);
    setRemote({ userId, theme: next });
    setSyncState('saving');
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try { window.localStorage.setItem(keyFor(userId), next); } catch {}
    refresh();
    try {
      const saved = await saveUserPreferences(userId, { theme: next });
      setSyncState(saved._stored === 'firestore' ? 'synced' : 'local');
    } catch {
      setSyncState('local');
    }
  }, [userId]);

  return { theme, setTheme, isDark: theme === 'dark', syncState };
}
