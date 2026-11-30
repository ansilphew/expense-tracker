import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { cacheScope, request } from '../../api/client';

const memoryCache = new Map();

export default function useActivity({
  month,
  date,
  type = 'all',
  revision = 0,
}) {
  const queryKey = `${month}:${date || ''}:${type}`;
  const cacheKey = `${cacheScope()}:activity:${queryKey}`;
  const [data, setData] = useState(() => memoryCache.get(cacheKey) || null),
    [loading, setLoading] = useState(() => !memoryCache.has(cacheKey)),
    [error, setError] = useState('');
  const seq = useRef(0),
    page = useRef(1),
    pending = useRef(false);
  const load = useCallback(
    async (nextPage = 1, silent = false) => {
      const scope = cacheScope(),
        key = `${scope}:activity:${queryKey}`,
        id = ++seq.current;
      pending.current = true;
      if (!silent) setLoading(true);
      setError('');
      try {
        const result = await request(
          `/finance/transactions?month=${month}&type=${type}&page=${nextPage}${date ? `&date=${date}` : ''}`,
        );
        if (id !== seq.current || scope !== cacheScope()) return;
        page.current = nextPage;
        setData((previous) => {
          const prevItems =
            previous?.queryKey === queryKey ? previous.items : [];
          const next = {
            ...result,
            queryKey,
            items:
              nextPage === 1
                ? result.items
                : [...prevItems, ...result.items].filter(
                    (item, index, all) =>
                      all.findIndex(
                        (other) =>
                          other.type === item.type && other._id === item._id,
                      ) === index,
                  ),
          };
          memoryCache.set(key, next);
          AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
          return next;
        });
      } catch (e) {
        if (id === seq.current) setError(e.message);
      } finally {
        if (id === seq.current) {
          pending.current = false;
          setLoading(false);
        }
      }
    },
    [month, date, type, queryKey],
  );
  useEffect(() => {
    let live = true;
    const key = `${cacheScope()}:activity:${queryKey}`;
    page.current = 1;
    const cached = memoryCache.get(key);
    if (cached) {
      setData(cached);
      setLoading(false);
      load(1, true);
      return () => {
        live = false;
        seq.current++;
        pending.current = false;
      };
    }
    setLoading(true);
    AsyncStorage.getItem(key)
      .then((v) => {
        if (!live) return;
        if (v) {
          const parsed = JSON.parse(v);
          memoryCache.set(key, parsed);
          setData(parsed);
          setLoading(false);
          load(1, true);
        } else {
          load(1, false);
        }
      })
      .catch(() => {
        if (live) load(1, false);
      });
    return () => {
      live = false;
      seq.current++;
      pending.current = false;
    };
  }, [load, revision, queryKey]);
  return {
    data: data?.queryKey === queryKey ? data : null,
    loading,
    error,
    reload: () => load(1, true),
    loadMore: () => {
      if (!pending.current && data?.hasMore) load(page.current + 1, true);
    },
  };
}
