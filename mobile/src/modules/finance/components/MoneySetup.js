import React, { useRef, useState } from 'react';
import { View, Pressable } from 'react-native';
import Text from '../../../components/Typography';
import Field from '../../../components/Field';
import Button from '../../../components/Button';
import DatePicker from '../../../components/DatePicker';
import { colors } from '../../../constants/theme';
export default function MoneySetup({
  mutate,
  busy,
  today,
  onChange,
  section = 'income',
  inModal = false,
  onDone,
}) {
  const [kind, setKind] = useState(section === 'income' ? 'salary' : 'bill'),
    [title, setTitle] = useState(''),
    [amount, setAmount] = useState(''),
    [date, setDate] = useState(today),
    [duration, setDuration] = useState(''),
    [error, setError] = useState('');
  const key = useRef(null),
    lock = useRef(false);
  async function save() {
    if (lock.current) return;
    if (
      !/^\d+(\.\d{1,2})?$/.test(amount) ||
      Number(amount) <= 0 ||
      Number(amount) > 1e9
    ) {
      setError('Enter a valid amount.');
      return;
    }
    if (kind !== 'salary' && !title.trim()) {
      setError('Enter a name.');
      return;
    }
    if (
      kind === 'emi' &&
      (!/^\d+$/.test(duration) ||
        Number(duration) < 1 ||
        Number(duration) > 600)
    ) {
      setError('Enter 1–600 instalments.');
      return;
    }
    setError('');
    lock.current = true;
    key.current ||= `manual-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const body =
      kind === 'credit'
        ? { title, amount: Number(amount), date, key: key.current }
        : {
            title: kind === 'salary' ? 'Salary' : title,
            amount: Number(amount),
            kind,
            day: Number(date.slice(8, 10)),
            start: date.slice(0, 7),
            duration: kind === 'emi' ? Number(duration) : 0,
          };
    try {
      if (
        await mutate(
          kind === 'credit' ? '/finance/credits' : '/finance/schedules',
          body,
        )
      ) {
        setAmount('');
        setTitle('');
        key.current = null;
        onChange();
        onDone?.();
      }
    } finally {
      lock.current = false;
    }
  }
  return (
    <View
      style={
        inModal
          ? { gap: 16 }
          : {
              padding: 18,
              borderRadius: 20,
              backgroundColor: 'white',
              gap: 16,
            }
      }
    >
      <View
        style={{
          flexDirection: 'row',
          gap: 6,
          backgroundColor: colors.surface,
          padding: 4,
          borderRadius: 16,
        }}
      >
        {(section === 'income'
          ? [
              ['salary', 'Salary'],
              ['credit', 'Other income'],
            ]
          : [
              ['bill', 'Monthly bill'],
              ['emi', 'EMI'],
            ]
        ).map(([id, label]) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: kind === id }}
            onPress={() => {
              setKind(id);
              setError('');
              key.current = null;
            }}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 11,
              borderRadius: 12,
              backgroundColor: kind === id ? colors.primary : 'transparent',
            }}
          >
            <Text
              style={{
                fontSize: 14,
                fontWeight: '600',
                color: kind === id ? 'white' : colors.ink,
              }}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      {kind !== 'salary' && (
        <Field
          label={
            kind === 'credit'
              ? 'Income name'
              : kind === 'emi'
                ? 'EMI name'
                : 'Bill name'
          }
          placeholder={
            kind === 'bill'
              ? 'House rent'
              : kind === 'emi'
                ? 'Car loan'
                : 'Freelance work'
          }
          value={title}
          onChangeText={setTitle}
          maxLength={80}
        />
      )}
      <Field
        label={kind === 'salary' ? 'Salary amount (₹)' : 'Amount (₹)'}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
        placeholder="0.00"
      />
      <DatePicker
        label={
          kind === 'salary'
            ? 'Salary date'
            : kind === 'credit'
              ? 'Received date'
              : 'First payment date'
        }
        value={date}
        onChange={setDate}
      />
      {kind === 'emi' && (
        <Field
          label="Number of instalments"
          value={duration}
          onChangeText={setDuration}
          keyboardType="number-pad"
          placeholder="12"
        />
      )}
      {kind !== 'credit' && (
        <Text style={{ fontSize: 12, color: colors.muted }}>
          Repeats monthly on this day. For shorter months, we use the last day.
        </Text>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </Text>
      )}
      <Button
        title={
          kind === 'salary'
            ? 'Save salary'
            : kind === 'credit'
              ? 'Save income'
              : 'Save payment'
        }
        loading={busy}
        onPress={save}
      />
    </View>
  );
}
