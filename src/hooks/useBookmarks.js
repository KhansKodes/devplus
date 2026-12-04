import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';

export function useBookmarks() {
  const { user } = useAuth();
  const key = `devpulse:bookmarks:${user?.id || 'guest'}`;
  const [items, setItems] = useState([]);
  useEffect(() => {
    const load = () => {
      try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        setItems(Array.isArray(value) ? value : []);
      } catch {
        setItems([]);
      }
    };
    load();
    window.addEventListener('devpulse:bookmarks', load);
    window.addEventListener('storage', load);
    return () => {
      window.removeEventListener('devpulse:bookmarks', load);
      window.removeEventListener('storage', load);
    };
  }, [key]);
  return items;
}
