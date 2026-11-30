import { refreshReminders } from './reminders';
import { cacheScope, request } from '../../api/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
export default function useFinance(month, revision) {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [refreshing, setRefreshing] = useState(false);
  const seq = useRef(0),
    lock = useRef(false);
  const reload = useCallback(async () => {
    const scope = cacheScope(),
      id = ++seq.current;
    setRefreshing(true);
    try {
      const fresh = await request(`/finance?month=${month}`);
      if (id === seq.current && scope === cacheScope()) {
        setData(fresh);
        setError('');
        await AsyncStorage.setItem(
          `${scope}:finance:${month}`,
          JSON.stringify(fresh),
        ).catch(() => {});
        refreshReminders().catch(() => {});
      }
    } catch (e) {
      if (id === seq.current) setError(e.message);
    } finally {
      if (id === seq.current) setRefreshing(false);
    }
  }, [month]);
  useEffect(() => {
    let live = true;
    const id = ++seq.current;
    setData(null);
    setError('');
    AsyncStorage.getItem(`${cacheScope()}:finance:${month}`)
      .then((v) => {
        if (live && id === seq.current && v) setData(JSON.parse(v));
      })
      .catch(() => {})
      .finally(() => {
        if (live) reload();
      });
    return () => {
      live = false;
      seq.current++;
    };
  }, [month, reload]);
  useEffect(() => {
    if (revision) reload();
  }, [revision, reload]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') reload();
    });
    return () => sub.remove();
  }, [reload]);
  async function mutate(path, body, method = 'POST') {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await request(path, { method, body: JSON.stringify(body) });
      await reload();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { data, error, busy, refreshing, mutate, reload };
}
