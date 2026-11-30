import React, { useContext, useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  Platform,
  View,
  Pressable,
  StyleSheet,
  Switch,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path, Circle } from 'react-native-svg';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Pencil,
  LockKeyhole,
  ChevronRight,
  Bell,
  LogOut,
  Settings2,
  Trash2,
} from 'lucide-react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Text from '../../../components/Typography';
import Field from '../../../components/Field';
import Sheet from '../../../components/Sheet';
import Button from '../../../components/Button';
import { colors } from '../../../constants/theme';
import { SessionContext } from '../../auth/AuthGate';
import { request, cacheScope } from '../../../api/client';
import { refreshReminders } from '../../finance/reminders';

async function pickProfilePhoto() {
  if (Platform.OS !== 'web') {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      throw new Error('Allow photo library access to update your profile photo.');
    }
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.35,
    base64: true,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  const asset = result.assets[0];
  return asset.base64
    ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
    : asset.uri;
}

function AccountForm({ mode, user, onClose, onSuccess, updateUser }) {
  const [name, setName] = useState(user.name || ''),
    [avatar, setAvatar] = useState(user.avatar || ''),
    [current, setCurrent] = useState(''),
    [password, setPassword] = useState(''),
    [confirm, setConfirm] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const profile = mode === 'profile';
  const initials = (user.name?.trim() || user.email)
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  async function save() {
    if (busy) return;
    setError('');
    if (profile && (!name.trim() || name.trim().length > 80)) {
      setError('Enter your name, up to 80 characters.');
      return;
    }
    if (
      !profile &&
      (password.length < 8 || password.length > 128 || password !== confirm)
    ) {
      setError(
        password !== confirm
          ? 'New passwords do not match.'
          : 'Use 8–128 characters for your new password.',
      );
      return;
    }
    setBusy(true);
    try {
      if (profile) {
        const updated = await request('/auth/profile', {
          method: 'PUT',
          body: JSON.stringify({ name: name.trim(), avatar }),
        });
        await updateUser({ ...updated, avatar });
        onSuccess('Profile updated.');
      } else {
        await request('/auth/password', {
          method: 'POST',
          body: JSON.stringify({
            currentPassword: current,
            newPassword: password,
          }),
        });
        onSuccess('Password updated. Other devices have been signed out.');
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet
      title={profile ? 'Edit profile' : 'Change password'}
      onClose={onClose}
      busy={busy}
    >
      {profile ? (
        <>
          <View style={s.modalAvatarRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              disabled={busy}
              onPress={async () => {
                setError('');
                try {
                  const picked = await pickProfilePhoto();
                  if (picked) setAvatar(picked);
                } catch (e) {
                  setError(e.message);
                }
              }}
              style={s.modalAvatar}
            >
              {avatar ? (
                <Image source={{ uri: avatar }} style={s.avatarImage} />
              ) : (
                <Text style={s.modalInitials}>{initials}</Text>
              )}
              <View style={s.modalCamera}>
                <Camera size={14} color="white" />
              </View>
            </Pressable>
            <View style={{ flex: 1, gap: 6 }}>
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={async () => {
                  setError('');
                  try {
                    const picked = await pickProfilePhoto();
                    if (picked) setAvatar(picked);
                  } catch (e) {
                    setError(e.message);
                  }
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.primary }}>
                  {avatar ? 'Change profile photo' : 'Add profile photo'}
                </Text>
              </Pressable>
              {!!avatar && (
                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={() => setAvatar('')}
                >
                  <Text style={{ fontSize: 12, color: colors.danger }}>
                    Remove photo
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
          <Field
            label="Name"
            value={name}
            onChangeText={setName}
            maxLength={80}
            autoCapitalize="words"
            editable={!busy}
          />
          <Text style={{ fontSize: 13, color: colors.muted }}>
            {user.email}
          </Text>
        </>
      ) : (
        <>
          <Field
            label="Current password"
            value={current}
            onChangeText={setCurrent}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            editable={!busy}
          />
          <Field
            label="New password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
            editable={!busy}
          />
          <Field
            label="Confirm new password"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
            editable={!busy}
          />
          <Text style={{ fontSize: 12, color: colors.muted }}>
            At least 8 characters.
          </Text>
        </>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </Text>
      )}
      <Button
        title={profile ? 'Save profile' : 'Update password'}
        loading={busy}
        onPress={save}
      />
    </Sheet>
  );
}
export default function SettingsScreen({ bottomPadding }) {
  const { session, logout, updateUser } = useContext(SessionContext),
    user = session.user;
  const [mode, setMode] = useState(null),
    [message, setMessage] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [preferences, setPreferences] = useState(false),
    [reminders, setReminders] = useState(false);
  useEffect(() => {
    let live = true;
    request('/auth/profile')
      .then(async (user) => {
        if (live) await updateUser(user);
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    AsyncStorage.getItem(`${cacheScope()}:notifications`)
      .then((v) => {
        if (live) setReminders(v === 'on');
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const insets = useSafeAreaInsets();
  const top = insets.top;
  const coverH = 180 + top;
  const displayName = user.name?.trim() || 'Your profile';
  const initials = (user.name?.trim() || user.email)
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase();
  async function toggleReminders(enabled) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (enabled) {
        if (Platform.OS === 'android')
          await Notifications.setNotificationChannelAsync('bills', {
            name: 'Bills and salary',
            importance: Notifications.AndroidImportance.DEFAULT,
          });
        const permission = await Notifications.requestPermissionsAsync();
        if (!permission.granted)
          throw new Error('Enable notifications in your device settings.');
        await AsyncStorage.setItem(`${cacheScope()}:notifications`, 'on');
        await refreshReminders();
      } else {
        await AsyncStorage.setItem(`${cacheScope()}:notifications`, 'off');
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
      setReminders(enabled);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <SafeAreaView edges={['left', 'right']} style={s.safe}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, { paddingBottom: bottomPadding }]}
      >
        <View style={[s.cover, { height: coverH }]}>
          <Svg
            width="100%"
            height="100%"
            viewBox={`0 0 560 ${coverH}`}
            preserveAspectRatio="xMidYMax slice"
          >
            <Circle cx="485" cy={25 + top * 0.5} r={130 + top * 0.4} fill="#285E48" />
            <Circle cx="60" cy={180 + top} r="130" fill="#356B50" />
            <Path
              d={`M0 ${145 + top} C110 ${190 + top} 140 ${95 + top} 280 ${95 + top} C420 ${95 + top} 450 ${190 + top} 560 ${145 + top} L560 ${coverH} L0 ${coverH} Z`}
              fill={colors.background}
            />
          </Svg>
          <Text style={[s.pageTitle, { top: 22 + top }]}>Profile</Text>
          <Text style={[s.coverBrand, { top: 25 + top }]}>luma.</Text>
        </View>
        <View style={s.identity}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            disabled={busy}
            onPress={async () => {
              setError('');
              setMessage('');
              try {
                const picked = await pickProfilePhoto();
                if (!picked) return;
                setBusy(true);
                const updated = await request('/auth/profile', {
                  method: 'PUT',
                  body: JSON.stringify({
                    name: user.name?.trim() || displayName,
                    avatar: picked,
                  }),
                });
                await updateUser({ ...updated, avatar: picked });
                setMessage('Profile photo updated.');
              } catch (e) {
                setError(e.message);
              } finally {
                setBusy(false);
              }
            }}
            style={s.avatarWrap}
          >
            <View style={s.avatar}>
              {user.avatar ? (
                <Image source={{ uri: user.avatar }} style={s.avatarImage} />
              ) : (
                <Text style={s.initials}>{initials}</Text>
              )}
            </View>
            <View style={s.cameraBadge}>
              <Camera size={14} color="white" />
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            onPress={() => {
              setMode('profile');
              setMessage('');
              setError('');
            }}
            style={s.edit}
          >
            <Pencil size={13} color={colors.primary} />
            <Text
              style={{ fontSize: 12, fontWeight: '600', color: colors.primary }}
            >
              Edit
            </Text>
          </Pressable>
          <Text style={s.name}>{displayName}</Text>
          <Text style={s.email}>{user.email}</Text>
        </View>
        <View style={s.body}>
          <Text style={s.eyebrow}>ACCOUNT</Text>
          <View style={s.group}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMode('password');
                setMessage('');
                setError('');
              }}
              style={s.row}
            >
              <View style={s.rowIcon}>
                <LockKeyhole size={20} color={colors.primary} />
              </View>
              <Text style={s.rowLabel}>Change password</Text>
              <ChevronRight size={18} color={colors.muted} />
            </Pressable>
            <View style={s.divider} />
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: preferences }}
              onPress={() => setPreferences(!preferences)}
              style={s.row}
            >
              <View style={s.rowIcon}>
                <Settings2 size={20} color={colors.primary} />
              </View>
              <Text style={s.rowLabel}>App preferences</Text>
              <ChevronRight
                size={18}
                color={colors.muted}
                style={{
                  transform: [{ rotate: preferences ? '90deg' : '0deg' }],
                }}
              />
            </Pressable>
          </View>
          {preferences && (
            <View style={s.group}>
              <View style={s.row}>
                <View style={s.rowIcon}>
                  <Bell size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={s.rowLabel}>Bill reminders</Text>
                  {Platform.OS === 'web' && (
                    <Text style={s.hint}>Available in the mobile app</Text>
                  )}
                </View>
                {Platform.OS !== 'web' && (
                  <Switch
                    accessibilityLabel="Bill reminders"
                    value={reminders}
                    disabled={busy}
                    onValueChange={toggleReminders}
                    trackColor={{ false: '#D6DDCF', true: colors.primary }}
                  />
                )}
              </View>
              <View style={s.divider} />
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={async () => {
                  setBusy(true);
                  setError('');
                  try {
                    const scope = cacheScope();
                    const keys = await AsyncStorage.getAllKeys();
                    await AsyncStorage.multiRemove(
                      keys.filter(
                        (k) =>
                          k.startsWith(scope + ':finance:') ||
                          k.startsWith(scope + ':expenses:'),
                      ),
                    );
                    setMessage('Cache cleared.');
                  } catch (e) {
                    setError(e.message);
                  } finally {
                    setBusy(false);
                  }
                }}
                style={s.row}
              >
                <View style={s.rowIcon}>
                  <Trash2 size={19} color={colors.primary} />
                </View>
                <Text style={s.rowLabel}>Clear cached data</Text>
                <ChevronRight size={18} color={colors.muted} />
              </Pressable>
            </View>
          )}
          {!!message && (
            <Text
              accessibilityLiveRegion="polite"
              style={{ color: colors.primary, fontSize: 13, lineHeight: 20 }}
            >
              {message}
            </Text>
          )}
          {!!error && (
            <Text
              accessibilityRole="alert"
              style={{ color: colors.danger, fontSize: 13, lineHeight: 20 }}
            >
              {error}
            </Text>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Log out"
            disabled={busy}
            onPress={async () => {
              setBusy(true);
              try {
                if (Platform.OS !== 'web')
                  await Notifications.cancelAllScheduledNotificationsAsync();
                await logout();
              } catch (e) {
                setError(e.message);
                setBusy(false);
              }
            }}
            style={({ pressed }) => [
              s.logout,
              { opacity: pressed || busy ? 0.5 : 1 },
            ]}
          >
            <LogOut size={19} color={colors.primary} />
            <Text
              style={{ fontSize: 15, fontWeight: '600', color: colors.primary }}
            >
              Log out
            </Text>
          </Pressable>
          <Text style={s.footer}>A little clarity. Every day.</Text>
        </View>
      </ScrollView>
      {mode && (
        <AccountForm
          mode={mode}
          user={user}
          updateUser={updateUser}
          onClose={() => setMode(null)}
          onSuccess={(message) => {
            setMode(null);
            setMessage(message);
          }}
        />
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { maxWidth: 560, width: '100%', alignSelf: 'center' },
  cover: { height: 180, backgroundColor: colors.primary, overflow: 'hidden' },
  pageTitle: {
    position: 'absolute',
    top: 22,
    left: 24,
    fontSize: 23,
    fontWeight: '600',
    color: 'white',
  },
  coverBrand: {
    position: 'absolute',
    top: 25,
    right: 24,
    color: '#AECBAA',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -1,
  },
  identity: {
    alignItems: 'center',
    marginTop: -72,
    paddingHorizontal: 24,
    paddingBottom: 30,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 6,
    borderColor: colors.background,
    backgroundColor: '#D8E7CB',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primary,
    borderWidth: 2.5,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  modalAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#D8E7CB',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  modalInitials: { fontSize: 22, fontWeight: '600', color: colors.primary },
  modalCamera: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontSize: 34, fontWeight: '600', color: colors.primary },
  edit: {
    position: 'absolute',
    right: 24,
    top: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.pale,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  name: {
    fontSize: 26,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  email: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 8,
    textAlign: 'center',
  },
  body: { paddingHorizontal: 22, gap: 16 },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: colors.muted,
    fontWeight: '600',
    marginTop: 6,
  },
  group: { backgroundColor: 'white', borderRadius: 22, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 17,
    gap: 12,
    minHeight: 72,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.pale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 14, fontWeight: '600', flex: 1 },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 65,
    marginRight: 18,
  },
  hint: { color: colors.muted, fontSize: 11 },
  logout: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D9E2D2',
    borderRadius: 17,
    padding: 18,
    marginTop: 22,
  },
  footer: {
    fontSize: 11,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
});
