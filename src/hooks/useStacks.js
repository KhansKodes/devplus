import { useCallback, useEffect, useState } from 'react';
import { fetchStacks } from '../services/stackService';
import { useAuth } from './useAuth';
import { useOnlineStatus } from './useOfflineCache';
import { messageOf } from '../utils/format';

export function useStacks() {
  const { user } = useAuth();
  const online = useOnlineStatus();
  const [stacks, setStacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    if (!user) {
      setStacks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      setStacks(await fetchStacks(user.id, online));
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setLoading(false);
    }
  }, [online, user?.id]);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { stacks, loading, error, online, refresh };
}

export function getStackRole(stack, userId) {
  return (
    stack?.stack_members?.find((member) => member.user_id === userId)?.role ||
    (stack?.owner_id === userId ? 'owner' : 'viewer')
  );
}
