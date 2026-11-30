import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { request, cacheScope } from '../../api/client';
import { localDate, shiftMonth } from '../../utils/format';
let pending = Promise.resolve();
export function refreshReminders() {
  const scope = cacheScope();
  pending = pending
    .catch(() => {})
    .then(async () => {
      if (
        Platform.OS === 'web' ||
        (await AsyncStorage.getItem(`${scope}:notifications`)) !== 'on'
      )
        return;
      const month = localDate().slice(0, 7);
      const results = await Promise.all(
        [0, 1, 2].map((offset) =>
          request(`/finance?month=${shiftMonth(month, offset)}`),
        ),
      );
      if (scope !== cacheScope()) return;
      const upcoming = results
        .flatMap((data) => data.reminders)
        .filter(
          (item) => !item.paid && new Date(item.due + 'T09:00:00') > new Date(),
        )
        .sort((a, b) => a.due.localeCompare(b.due))
        .slice(0, 60);
      await Notifications.cancelAllScheduledNotificationsAsync();
      for (const item of upcoming)
        await Notifications.scheduleNotificationAsync({
          content: {
            title: item.kind === 'salary' ? 'Salary check' : 'Bill reminder',
            body: `${item.title} · ₹${item.amount}`,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: new Date(item.due + 'T09:00:00'),
            channelId: 'bills',
          },
        });
    });
  return pending;
}
