import { refreshReminders } from '../../finance/reminders';
import React, { useContext, useState } from 'react';
import { ScrollView, Text, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SessionContext } from '../../auth/AuthGate';
import { request, cacheScope } from '../../../api/client';
import { localDate } from '../../../utils/format';
import Button from '../../../components/Button';
export default function SettingsScreen({ bottomPadding }) {
  const { session, logout } = useContext(SessionContext);
  const [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false);
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: bottomPadding, gap: 20 }}>
        <Text style={{ fontSize: 28, fontWeight: '700' }}>Settings</Text>
        <Text>{session.user.email}</Text>
        <Text>Currency: INR · Dates follow your device timezone</Text>
        <Button
          title="Enable / refresh bill reminders"
          loading={busy}
          onPress={async () => {
            setBusy(true);
            try {
              if (Platform.OS === 'web') throw new Error('Notifications require the native app.');
              if (Platform.OS === 'android')
                await Notifications.setNotificationChannelAsync('bills', {
                  name: 'Bills and salary',
                  importance: Notifications.AndroidImportance.DEFAULT,
                });
              const p = await Notifications.requestPermissionsAsync();
              if (!p.granted) throw new Error('Enable notification permission in device settings.');
              await AsyncStorage.setItem(`${cacheScope()}:notifications`, 'on');
              await refreshReminders();
              setMessage(
                'Reminders enabled for upcoming bills and salary. Open Luma regularly to refresh the next three months (up to 60 reminders).',
              );
            } catch (e) {
              setMessage(e.message);
            } finally {
              setBusy(false);
            }
          }}
        />
        <Button
          secondary
          title="Disable reminders"
          onPress={async () => {
            await Notifications.cancelAllScheduledNotificationsAsync();
            setMessage('Reminders disabled.');
          }}
        />
        <Button
          secondary
          title="Clear cached data"
          onPress={async () => {
            const keys = await AsyncStorage.getAllKeys();
            await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith(cacheScope() + ':finance:') || k.startsWith(cacheScope() + ':expenses:')));
            setMessage('Cache cleared.');
          }}
        />
        <Text>{message}</Text>
        <Button
          title="Sign out"
          onPress={async () => {
            if (Platform.OS !== 'web') await Notifications.cancelAllScheduledNotificationsAsync();
            await logout();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
