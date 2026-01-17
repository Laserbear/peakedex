import { useState, useEffect } from 'react';

const STORAGE_KEY = 'mapbox_token';

export function useMapboxToken() {
  const [token, setTokenState] = useState(() => {
    // Check localStorage first, then env variable
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return stored;

    const envToken = import.meta.env.VITE_MAPBOX_TOKEN;
    if (envToken && envToken !== 'YOUR_MAPBOX_TOKEN') return envToken;

    return null;
  });

  const setToken = (newToken) => {
    if (newToken) {
      localStorage.setItem(STORAGE_KEY, newToken);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    setTokenState(newToken);
  };

  const clearToken = () => {
    localStorage.removeItem(STORAGE_KEY);
    setTokenState(null);
  };

  const isValid = token && token.length > 20 && token.startsWith('pk.');

  return {
    token,
    setToken,
    clearToken,
    hasToken: !!token,
    isValid
  };
}

export default useMapboxToken;
