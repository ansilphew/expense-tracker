import React, { useMemo, useState } from 'react';
import { View, Pressable, PanResponder, StyleSheet } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react-native';
import Text from '../../../components/Typography';
import Field from '../../../components/Field';
import Button from '../../../components/Button';
import DatePicker from '../../../components/DatePicker';
import Sheet from '../../../components/Sheet';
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
        style={{
          minHeight: 44,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontWeight: '600', color: colors.ink }}>
            {item.title} · {money(item.amount)}
          </Text>
          {!!item.cancelledFrom && (
            <Text style={{ fontSize: 12, color: colors.muted }}>Cancelled</Text>
          )}
        </View>
        {open ? (
          <ChevronUp size={18} color={colors.muted} />
        ) : (
          <ChevronDown size={18} color={colors.muted} />
        )}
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
export function ManageMoneyModal({ data, onClose, ...props }) {
  const [tab, setTab] = useState('income');
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dx) > 24 && Math.abs(g.dx) > Math.abs(g.dy) * 1.4,
        onPanResponderRelease: (_, g) => {
          if (g.dx < -40) setTab('expense');
          else if (g.dx > 40) setTab('income');
        },
      }),
    [],
  );
  const schedules =
    tab === 'income'
      ? data.schedules.filter((i) => i.kind === 'salary')
      : data.schedules.filter((i) => i.kind !== 'salary');
  const credits = tab === 'income' ? data.credits : [];

  return (
    <Sheet title="Manage income & expense" onClose={onClose} busy={props.busy}>
      <View style={s.tabs}>
        {[
          ['income', 'Income', ArrowDownLeft],
          ['expense', 'Expense', ArrowUpRight],
        ].map(([id, label, Icon]) => {
          const active = tab === id;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(id)}
              style={[s.tab, active && s.tabActive]}
            >
              <Icon size={16} color={active ? 'white' : colors.primary} />
              <Text style={[s.tabText, active && { color: 'white' }]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View {...pan.panHandlers} style={{ gap: 10, minHeight: 160 }}>
        {!schedules.length && !credits.length ? (
          <View style={s.empty}>
            <Text style={{ color: colors.muted, textAlign: 'center' }}>
              No saved {tab} entries yet.
            </Text>
          </View>
        ) : (
          <>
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
          </>
        )}
      </View>
    </Sheet>
  );
}

const s = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: 4,
    borderRadius: 16,
    gap: 6,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  empty: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ManageMoneyModal;
