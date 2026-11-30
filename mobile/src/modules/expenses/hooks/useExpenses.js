import { cacheScope } from '../../../api/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { expenseApi } from '../expense.api';
export function useExpenses(month) {
  const [data, setData] = useState({
    expenses: [],
    categories: [],
    summary: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const reload = useCallback(async () => {
    const scope = cacheScope();
    const current = ++sequence.current;
    setLoading(true);
    setError('');
    try {
      const [expenses, categories, summary] = await Promise.all([
        expenseApi.list(month),
        expenseApi.categories(),
        expenseApi.summary(month),
      ]);
      if (current === sequence.current && scope === cacheScope()) {
        setData({ expenses, categories, summary });
        await AsyncStorage.setItem(
          `${scope}:expenses:${month}`,
          JSON.stringify({ expenses, categories, summary }),
        );
      }
    } catch (error) {
      if (current === sequence.current) setError(error.message);
    } finally {
      if (current === sequence.current) setLoading(false);
    }
  }, [month]);
  useEffect(() => {
    let live = true;
    setData((previous) => ({ ...previous, expenses: [], summary: null }));
    const current = sequence.current;
    AsyncStorage.getItem(`${cacheScope()}:expenses:${month}`)
      .then((value) => {
        if (live && value && current === sequence.current)
          setData(JSON.parse(value));
      })
      .catch(() => {})
      .finally(() => {
        if (live) reload();
      });
    return () => {
      live = false;
      sequence.current++;
    };
  }, [reload]);
  return { ...data, loading, error, reload };
}
