import { refreshReminders } from './reminders';
import { cacheScope } from '../../api/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { request } from '../../api/client';
export default function useFinance(month, revision) {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const seq = useRef(0);
  const reload = useCallback(async () => {
    const scope = cacheScope();
    const id = ++seq.current;
    try {
      const fresh = await request(`/finance?month=${month}`);
      if (id === seq.current) {
        setData(fresh);
        setError('');
        refreshReminders().catch(() => {});
      }
      await AsyncStorage.setItem(`${scope}:finance:${month}`, JSON.stringify(fresh)).catch(
        () => {},
      );
    } catch (e) {
      if (id === seq.current) setError(e.message);
    }
  }, [month]);
  useEffect(() => {
    let live = true;
    setData(null);
    AsyncStorage.getItem(`${cacheScope()}:finance:${month}`)
      .then((v) => {
        if (live && v) setData(JSON.parse(v));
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
  const lock = useRef(false);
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
  return { data, error, busy, mutate, reload };
}
