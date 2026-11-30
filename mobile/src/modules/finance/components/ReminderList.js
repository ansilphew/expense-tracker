import React from 'react';
import { View, Text } from 'react-native';
import Button from '../../../components/Button';
import { money } from '../../../utils/format';
export default function ReminderList({ items, today, month, mutate, busy, onChange }) {
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Bills & payday</Text>
      {!items.length && (
        <Text style={{ color: '#817A8D' }}>
          Set up your salary, recurring bills or an EMI below.
        </Text>
      )}
      {items.map((item) => (
        <View
          key={item._id}
          style={{ backgroundColor: 'white', borderRadius: 20, padding: 18, gap: 10 }}
        >
          <Text style={{ fontWeight: '700' }}>
            {item.title} · {money(item.amount)}
          </Text>
          <Text style={{ color: '#817A8D' }}>
            Due {item.due}
            {item.kind === 'emi' ? ` · ${item.duration} instalments` : ''}
          </Text>
          {item.paid ? (
            <Text style={{ color: '#278A68' }}>
              {item.kind === 'salary' ? 'Credited ✓' : 'Paid ✓'}
            </Text>
          ) : item.due > today ? (
            <Text style={{ color: '#9B72EF' }}>Upcoming</Text>
          ) : (
            <Button
              title={item.kind === 'salary' ? 'Salary credited? Yes' : 'Mark paid'}
              disabled={busy}
              onPress={async () => {
                if (await mutate(`/finance/schedules/${item._id}/confirm`, { month, today }))
                  onChange();
              }}
            />
          )}
        </View>
      ))}
    </View>
  );
}
