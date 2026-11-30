import { useCallback, useEffect, useRef, useState } from 'react';
import { request } from '../../api/client';
export default function useActivity({
  month,
  date,
  type = 'all',
  revision = 0,
}) {
  const queryKey = `${month}:${date || ''}:${type}`;
  const [data, setData] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState('');
  const seq = useRef(0),
    page = useRef(1),
    pending = useRef(false);
  const load = useCallback(
    async (nextPage = 1) => {
      const id = ++seq.current;
      pending.current = true;
      setLoading(true);
      setError('');
      try {
        const result = await request(
          `/finance/transactions?month=${month}&type=${type}&page=${nextPage}${date ? `&date=${date}` : ''}`,
        );
        if (id !== seq.current) return;
        page.current = nextPage;
        setData((previous) => ({
          ...result,
          queryKey,
          items:
            nextPage === 1
              ? result.items
              : [...(previous?.items || []), ...result.items].filter(
                  (item, index, all) =>
                    all.findIndex(
                      (other) =>
                        other.type === item.type && other._id === item._id,
                    ) === index,
                ),
        }));
      } catch (e) {
        if (id === seq.current) setError(e.message);
      } finally {
        if (id === seq.current) {
          pending.current = false;
          setLoading(false);
        }
      }
    },
    [month, date, type],
  );
  useEffect(() => {
    setData(null);
    page.current = 1;
    load();
    return () => {
      seq.current++;
      pending.current = false;
    };
  }, [load, revision]);
  return {
    data: data?.queryKey === queryKey ? data : null,
    loading,
    error,
    reload: () => load(),
    loadMore: () => {
      if (!pending.current && data?.hasMore) load(page.current + 1);
    },
  };
}
