import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import Text from '../../../components/Typography';
import Field from '../../../components/Field';
import Button from '../../../components/Button';
import DatePicker from '../../../components/DatePicker';
import { money } from '../../../utils/format';
import { colors } from '../../../constants/theme';
function Editor({ item, type, mutate, onChange, busy, month }) {
  const [open, setOpen] = useState(false),
    [title, setTitle] = useState(item.title),
    [amount, setAmount] = useState(String(item.amount)),
    [date, setDate] = useState(
      item.date ||
        `${month}-${String(Math.min(item.day, new Date(Number(month.slice(0, 4)), Number(month.slice(5)), 0).getDate())).padStart(2, '0')}`,
    ),
    [confirm, setConfirm] = useState(false);
  const salary = item.kind === 'salary',
    recordedSalary = type === 'credits' && item.key?.startsWith('schedule-'),
    path = `/finance/${type}/${item._id}`;
  return (
    <View
      style={{
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 16,
        gap: 12,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={{ fontWeight: '600' }}>
          {item.title} · {money(item.amount)}
          {item.cancelledFrom ? ' · Cancelled' : ''}
        </Text>
        <Text style={{ fontSize: 12, color: colors.muted }}>
          {open ? 'Close' : 'Manage'}
        </Text>
      </Pressable>
      {open && (
        <>
          {!recordedSalary && !item.cancelledFrom && (
            <>
              {!salary && (
                <Field
                  label="Name"
                  value={title}
                  onChangeText={setTitle}
                  maxLength={80}
                />
              )}
              <Field
                label={salary ? 'Salary amount (₹)' : 'Amount (₹)'}
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
              <DatePicker
                label={
                  salary
                    ? 'Salary date'
                    : type === 'schedules'
                      ? 'Monthly payment date'
                      : 'Received date'
                }
                value={date}
                onChange={setDate}
              />
              {type === 'schedules' && (
                <Text style={{ fontSize: 12, color: colors.muted }}>
                  Only the monthly day changes. Existing payments stay
                  unchanged.
                </Text>
              )}
              <Button
                title="Save changes"
                disabled={busy}
                onPress={async () => {
                  if (
                    await mutate(
                      path,
                      {
                        title,
                        amount: Number(amount),
                        ...(type === 'schedules'
                          ? { day: Number(date.slice(8)) }
                          : { date }),
                      },
                      'PUT',
                    )
                  ) {
                    onChange();
                    setOpen(false);
                  }
                }}
              />
            </>
          )}
          {recordedSalary && (
            <Text style={{ fontSize: 12, color: colors.muted }}>
              To correct a received salary, reverse it here, then confirm it
              again in Income.
            </Text>
          )}
          {!item.cancelledFrom &&
            (confirm ? (
              <>
                <Text>
                  {type === 'schedules'
                    ? `Cancel from ${month}? Recorded payments remain.`
                    : 'Reverse this income? Your balance will decrease.'}
                </Text>
                <Button
                  title="Confirm reversal"
                  disabled={busy}
                  onPress={async () => {
                    if (
                      await mutate(
                        type === 'schedules' ? path + '/cancel' : path,
                        { month },
                        type === 'schedules' ? 'POST' : 'DELETE',
                      )
                    ) {
                      onChange();
                      setOpen(false);
                      setConfirm(false);
                    }
                  }}
                />
                <Button
                  title="Keep"
                  secondary
                  disabled={busy}
                  onPress={() => setConfirm(false)}
                />
              </>
            ) : (
              <Button
                secondary
                disabled={busy}
                title={
                  type === 'schedules' ? 'Cancel schedule' : 'Reverse income'
                }
                onPress={() => setConfirm(true)}
              />
            ))}
        </>
      )}
    </View>
  );
}
export default function ManageMoney({ data, ...props }) {
  const [open, setOpen] = useState(false);
  return (
    <View
      style={{
        gap: 12,
        borderTopWidth: 1,
        borderColor: colors.border,
        paddingTop: 16,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={{ paddingVertical: 12 }}
      >
        <Text style={{ fontSize: 16, fontWeight: '600' }}>
          Manage saved entries {open ? '−' : '+'}
        </Text>
      </Pressable>
      {open && (
        <>
          {[
            [
              'Income',
              data.schedules.filter((i) => i.kind === 'salary'),
              data.credits,
            ],
            ['Expenses', data.schedules.filter((i) => i.kind !== 'salary'), []],
          ].map(([heading, schedules, credits]) => (
            <View key={heading} style={{ gap: 10 }}>
              <Text style={{ fontWeight: '600' }}>{heading}</Text>
              {!schedules.length && !credits.length && (
                <Text style={{ color: colors.muted }}>No saved entries.</Text>
              )}
              {schedules.map((item) => (
                <Editor
                  key={item._id}
                  item={item}
                  type="schedules"
                  {...props}
                />
              ))}
              {credits.map((item) => (
                <Editor key={item._id} item={item} type="credits" {...props} />
              ))}
            </View>
          ))}
        </>
      )}
    </View>
  );
}
