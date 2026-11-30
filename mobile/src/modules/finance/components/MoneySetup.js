import React, { useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import Field from '../../../components/Field';
import Button from '../../../components/Button';
export default function MoneySetup({ mutate, busy, month, today, onChange }) {
  const [kind, setKind] = useState('credit'),
    [title, setTitle] = useState(''),
    [amount, setAmount] = useState(''),
    [day, setDay] = useState('1'),
    [duration, setDuration] = useState('12'),
    [start, setStart] = useState(month);
  const key = useRef(null);
  return (
    <View style={{ padding: 20, borderRadius: 24, backgroundColor: 'white', gap: 15 }}>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Plan your money</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[
          ['credit', 'Add money'],
          ['salary', 'Salary'],
          ['bill', 'Monthly bill'],
          ['emi', 'EMI'],
        ].map(([id, label]) => (
          <Pressable
            key={id}
            onPress={() => setKind(id)}
            style={{
              padding: 10,
              borderRadius: 12,
              backgroundColor: kind === id ? '#E9DCFF' : '#F7F5FA',
            }}
          >
            <Text>{label}</Text>
          </Pressable>
        ))}
      </View>
      <Field
        label="Name"
        placeholder={
          kind === 'bill' ? 'House rent, electricity, water…' : 'Salary, opening balance…'
        }
        value={title}
        onChangeText={setTitle}
      />
      <Field
        label="Amount (₹)"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      {kind !== 'credit' && (
        <>
          <Field
            label="Monthly due day (1–31)"
            keyboardType="number-pad"
            value={day}
            onChangeText={setDay}
          />
          <Field label="Start month (YYYY-MM)" value={start} onChangeText={setStart} />
          {kind === 'emi' && (
            <Field
              label="Duration in months"
              keyboardType="number-pad"
              value={duration}
              onChangeText={setDuration}
            />
          )}
          <Text style={{ color: '#817A8D', fontSize: 12 }}>
            Short months use their last day. Balance changes only when you confirm payment or salary
            receipt.
          </Text>
        </>
      )}
      <Button
        title={kind === 'credit' ? 'Add to balance' : 'Save schedule'}
        loading={busy}
        onPress={async () => {
          if (!key.current)
            key.current = `manual-${Date.now()}-${Math.random().toString(36).slice(2)}`;
          const body =
            kind === 'credit'
              ? { title, amount: Number(amount), date: today, key: key.current }
              : {
                  title,
                  amount: Number(amount),
                  kind,
                  day: Number(day),
                  start,
                  duration: kind === 'emi' ? Number(duration) : 0,
                };
          if (await mutate(kind === 'credit' ? '/finance/credits' : '/finance/schedules', body)) {
            setTitle('');
            setAmount('');
            key.current = null;
            onChange();
          }
        }}
      />
    </View>
  );
}
