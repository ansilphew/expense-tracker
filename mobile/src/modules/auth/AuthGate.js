import React, { useEffect, useState } from 'react';
import { View, Platform, ScrollView } from 'react-native';
import Text from '../../components/Typography';
import * as SecureStore from 'expo-secure-store';
import { request, setToken } from '../../api/client';
import Field from '../../components/Field';
import Button from '../../components/Button';
export const SessionContext = React.createContext(null);
export default function AuthGate({ children }) {
  const [session, setSession] = useState(null),
    [ready, setReady] = useState(false),
    [register, setRegister] = useState(false),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    (Platform.OS === 'web'
      ? Promise.resolve(null)
      : SecureStore.getItemAsync('luma-session')
    )
      .then((v) => {
        if (v) {
          const s = JSON.parse(v);
          setToken(s.token, s.user.id);
          setSession(s);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  async function logout() {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {}
    setToken(null);
    setSession(null);
    setRegister(false);
    setPassword('');
    setError('');
    if (Platform.OS !== 'web')
      await SecureStore.deleteItemAsync('luma-session');
  }
  async function updateUser(user) {
    const next = { ...session, user };
    if (Platform.OS !== 'web')
      await SecureStore.setItemAsync('luma-session', JSON.stringify(next));
    setSession(next);
  }
  if (!ready) return <Text>Loading…</Text>;
  if (session)
    return (
      <SessionContext.Provider value={{ session, logout, updateUser }}>
        {children}
      </SessionContext.Provider>
    );
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'center',
        padding: 28,
        backgroundColor: '#F8F8F2',
      }}
    >
      <View
        style={{ gap: 20, maxWidth: 480, width: '100%', alignSelf: 'center' }}
      >
        <Text style={{ fontSize: 42, fontWeight: '800', color: '#174D3C' }}>
          Luma.
        </Text>
        <Text>
          {register ? 'Create your private money workspace' : 'Welcome back'}
        </Text>
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {!!error && <Text style={{ color: '#B34343' }}>{error}</Text>}
        <Button
          title={register ? 'Create account' : 'Sign in'}
          loading={busy}
          onPress={async () => {
            setBusy(true);
            setError('');
            try {
              const s = await request(
                '/auth/' + (register ? 'register' : 'login'),
                {
                  method: 'POST',
                  body: JSON.stringify({ email, password }),
                },
              );
              if (Platform.OS !== 'web')
                await SecureStore.setItemAsync(
                  'luma-session',
                  JSON.stringify(s),
                );
              setToken(s.token, s.user.id);
              setSession(s);
            } catch (e) {
              setError(e.message);
            } finally {
              setBusy(false);
            }
          }}
        />
        <Button
          secondary
          title={register ? 'Already registered? Sign in' : 'Create an account'}
          onPress={() => setRegister(!register)}
        />
      </View>
    </ScrollView>
  );
}
