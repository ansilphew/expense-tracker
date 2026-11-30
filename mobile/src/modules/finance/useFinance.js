import { refreshReminders } from './reminders';
import { cacheScope, request } from '../../api/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryCache = new Map();

export default function useFinance(month, revision) {
  const cacheKey = `${cacheScope()}:finance:${month}`;
  const [data, setData] = useState(() => memoryCache.get(cacheKey) || null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const seq = useRef(0),
    lock = useRef(false);
  const reload = useCallback(async () => {
    const scope = cacheScope(),
      key = `${scope}:finance:${month}`,
      id = ++seq.current;
    try {
      const fresh = await request(`/finance?month=${month}`);
      if (id === seq.current && scope === cacheScope()) {
        memoryCache.set(key, fresh);
        setData(fresh);
        setError('');
        await AsyncStorage.setItem(key, JSON.stringify(fresh)).catch(() => {});
        refreshReminders().catch(() => {});
      }
    } catch (e) {
      if (id === seq.current) setError(e.message);
    }
  }, [month]);
  useEffect(() => {
    let live = true;
    const id = ++seq.current;
    const key = `${cacheScope()}:finance:${month}`;
    const cached = memoryCache.get(key);
    if (cached) {
      setData(cached);
      setError('');
      reload();
      return () => {
        live = false;
        seq.current++;
      };
    }
    setError('');
    AsyncStorage.getItem(key)
      .then((v) => {
        if (live && id === seq.current) {
          if (v) {
            const parsed = JSON.parse(v);
            memoryCache.set(key, parsed);
            setData(parsed);
          } else {
            setData(null);
          }
        }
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
  return { data, error, busy, mutate, reload };
}
