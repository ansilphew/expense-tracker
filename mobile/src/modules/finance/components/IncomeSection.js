import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  View,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Text from '../../../components/Typography';
import Button from '../../../components/Button';
import Field from '../../../components/Field';
import DatePicker from '../../../components/DatePicker';
import { money } from '../../../utils/format';
import { colors } from '../../../constants/theme';
export function SalaryConfirmation({
  item,
  month,
  today,
  mutate,
  busy,
  onChange,
  onClose,
}) {
  const [deducted, setDeducted] = useState(false),
    [deduction, setDeduction] = useState(''),
    [date, setDate] = useState(today),
    [error, setError] = useState('');
  const net =
    (Math.round(item.amount * 100) - Math.round(Number(deduction || 0) * 100)) /
    100;
  const anim = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 240,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();
  }, [anim]);

  const handleClose = () => {
    if (busy || closing.current) return;
    closing.current = true;
    Animated.timing(anim, {
      toValue: 0,
      duration: 180,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      closing.current = false;
      onClose();
    });
  };

  return (
    <Modal
      visible
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: 20,
        }}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFillObject,
            { backgroundColor: '#10271F66', opacity: anim },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        </Animated.View>
        <Animated.View
          style={{
            maxHeight: '90%',
            width: '100%',
            maxWidth: 480,
            alignSelf: 'center',
            opacity: anim,
            transform: [
              {
                scale: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.95, 1],
                }),
              },
            ],
          }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{
              width: '100%',
              backgroundColor: colors.background,
              borderRadius: 24,
            }}
            contentContainerStyle={{ padding: 24, gap: 18 }}
          >
          <Text style={{ fontSize: 23, fontWeight: '600' }}>
            Salary credited?
          </Text>
          <Text>Expected salary: {money(item.amount)}</Text>
          <Text style={{ fontWeight: '600' }}>Any deduction this month?</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title="No deduction"
              secondary={deducted}
              disabled={busy}
              onPress={() => setDeducted(false)}
            />
            <Button
              title="Yes"
              secondary={!deducted}
              disabled={busy}
              onPress={() => setDeducted(true)}
            />
          </View>
          {deducted && (
            <Field
              label="Deduction (₹)"
              value={deduction}
              onChangeText={setDeduction}
              keyboardType="decimal-pad"
              placeholder="0.00"
            />
          )}
          <DatePicker
            label="Credited date"
            value={date}
            onChange={setDate}
            disabled={busy}
          />
          <Text style={{ fontSize: 19, fontWeight: '600' }}>
            Received: {money(deducted ? net : item.amount)}
          </Text>
          {!!error && (
            <Text accessibilityRole="alert" style={{ color: colors.danger }}>
              {error}
            </Text>
          )}
          <Button
            title="Save salary received"
            loading={busy}
            onPress={async () => {
              const value = deducted ? Number(deduction) : 0;
              if (
                deducted &&
                (!/^\d+(\.\d{1,2})?$/.test(deduction) || value > item.amount)
              ) {
                setError(
                  'Enter a deduction between zero and your salary amount.',
                );
                return;
              }
              if (date < item.due || date > today) {
                setError(
                  'Choose a credited date between the due date and today.',
                );
                return;
              }
              setError('');
              if (
                await mutate(`/finance/schedules/${item._id}/confirm`, {
                  month,
                  today: date,
                  deduction: value,
                })
              ) {
                onChange();
                onClose();
              } else setError('Could not save salary. Please try again.');
            }}
          />
          <Button
            title="Not yet / Close"
            secondary
            disabled={busy}
            onPress={handleClose}
          />
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export default function IncomeSection({
  data,
  today,
  month,
  mutate,
  busy,
  onChange,
}) {
  const [selected, setSelected] = useState(null);
  const items = (
    data.incomeReminders || data.reminders.filter((i) => i.kind === 'salary')
  )
    .filter((item) => !item.paid)
    .slice()
    .sort(
      (a, b) => Number(a.paid) - Number(b.paid) || a.due.localeCompare(b.due),
    );
  return (
    <View style={{ gap: 14 }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: '600' }}>Income</Text>
        <Text style={{ color: colors.primary, fontWeight: '600' }}>
          {money(data.income)} received
        </Text>
      </View>
      {!items.length && !data.credits.length && (
        <Text style={{ color: colors.muted }}>
          Add your salary or other income below.
        </Text>
      )}
      {items.map((item) => (
        <View
          key={item._id}
          style={{
            padding: 18,
            borderRadius: 18,
            gap: 10,
            backgroundColor:
              !item.paid && item.due <= today ? colors.pale : 'white',
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <Text style={{ fontWeight: '600', flex: 1 }}>{item.title}</Text>
            <Text>{money(item.amount)}</Text>
          </View>
          <Text style={{ fontSize: 12, color: colors.muted }}>
            {item.paid
              ? 'Received'
              : `Expected ${new Date(item.due + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
          </Text>
          {!item.paid && item.due <= today && (
            <>
              <Text>Has your salary been credited?</Text>
              <Button
                title="Review salary & save"
                disabled={busy}
                onPress={() => setSelected(item)}
              />
            </>
          )}
        </View>
      ))}
      {data.credits.map((item) => (
        <View
          key={item._id}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 12,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderColor: colors.border,
          }}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontWeight: '600' }}>{item.title}</Text>
            <Text style={{ fontSize: 12, color: colors.muted }}>
              {item.date}
              {item.deduction ? ` · Deducted ${money(item.deduction)}` : ''}
            </Text>
          </View>
          <Text style={{ color: colors.primary, fontWeight: '600' }}>
            +{money(item.amount)}
          </Text>
        </View>
      ))}
      {selected && (
        <SalaryConfirmation
          item={selected}
          {...{ today, month, mutate, busy, onChange }}
          onClose={() => setSelected(null)}
        />
      )}
    </View>
  );
}
