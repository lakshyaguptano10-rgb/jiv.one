import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEY, type UserProfile } from './types';

export function loadStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (!parsed?.character?.displayName) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Storage blocked: the profile lasts for this visit only.
  }
}

export function useProfileStorage() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setUserProfile(loadStoredProfile());
    setLoaded(true);
  }, []);

  const persistProfile = useCallback((profile: UserProfile) => {
    saveStoredProfile(profile);
    setUserProfile(profile);
  }, []);

  return { userProfile, setUserProfile: persistProfile, loaded };
}
