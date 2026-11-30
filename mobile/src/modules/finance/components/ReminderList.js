import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Text from '../../../components/Typography';
import {
  House,
  CreditCard,
  BriefcaseBusiness,
  CalendarDays,
} from 'lucide-react-native';
import Button from '../../../components/Button';
import { SalaryConfirmation } from './IncomeSection';
import { money } from '../../../utils/format';
import { colors } from '../../../constants/theme';
export default function ReminderList({
  items,
  today,
  month,
  mutate,
  busy,
  onChange,
}) {
  const [salaryItem, setSalaryItem] = useState(null);
  const sorted = items
    .slice()
    .sort(
      (a, b) => Number(a.paid) - Number(b.paid) || a.due.localeCompare(b.due),
    );
  return (
    <View style={{ gap: 16, marginTop: 4 }}>
      <View style={s.heading}>
        <Text style={s.title}>Upcoming</Text>
        <Text style={s.count}>
          {items.filter((i) => !i.paid).length} pending
        </Text>
      </View>
      {!items.length && (
        <View style={s.empty}>
          <CalendarDays size={26} color={colors.primary} />
          <Text style={s.name}>All clear for now</Text>
          <Text style={[s.meta, { textAlign: 'center' }]}>
            Add your salary, rent, EMI or monthly bills below.
          </Text>
        </View>
      )}
      <View>
        {sorted.map((item) => {
          const isSalary = item.kind === 'salary';
          const Icon = isSalary
            ? BriefcaseBusiness
            : item.kind === 'emi'
              ? CreditCard
              : House;
          return (
            <View key={item._id} style={s.row}>
              <View style={s.icon}>
                <Icon size={21} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                <Text style={s.name}>{item.title}</Text>
                <Text style={s.meta}>
                  {item.kind === 'emi'
                    ? 'EMI · '
                    : isSalary
                      ? 'Income · '
                      : 'Bill · '}
                  {isSalary && !item.paid ? 'Expected ' : 'Due '}
                  {new Date(item.due + 'T12:00:00').toLocaleDateString(
                    'en-IN',
                    { day: 'numeric', month: 'short' },
                  )}
                </Text>
                {!item.paid && item.due <= today && (
                  <Button
                    title={isSalary ? 'Review & save' : 'Mark paid'}
                    disabled={busy}
                    secondary
                    onPress={async () => {
                      if (isSalary) {
                        setSalaryItem(item);
                        return;
                      }
                      if (
                        await mutate(`/finance/schedules/${item._id}/confirm`, {
                          month,
                          today,
                        })
                      )
                        onChange();
                    }}
                  />
                )}
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={[s.amount, isSalary && { color: colors.primary }]}>
                  {isSalary ? '+' : ''}
                  {money(item.amount)}
                </Text>
                <Text
                  style={[
                    s.meta,
                    {
                      color: item.paid
                        ? colors.primary
                        : item.due < today
                          ? '#A3633D'
                          : colors.muted,
                    },
                  ]}
                >
                  {item.paid
                    ? isSalary
                      ? 'Received ✓'
                      : 'Paid ✓'
                    : item.due < today
                      ? 'Overdue'
                      : item.due === today
                        ? 'Due today'
                        : 'Upcoming'}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
      {salaryItem && (
        <SalaryConfirmation
          item={salaryItem}
          {...{ today, month, mutate, busy, onChange }}
          onClose={() => setSalaryItem(null)}
        />
      )}
    </View>
  );
}
const s = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 19, fontWeight: '600', color: colors.ink },
  count: { fontSize: 11, color: colors.muted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.pale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 15, fontWeight: '600', color: colors.ink },
  meta: { fontSize: 11, color: colors.muted, lineHeight: 17 },
  amount: { fontSize: 15, fontWeight: '600', color: colors.ink },
  empty: {
    backgroundColor: '#EFF2E9',
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    gap: 10,
  },
});
