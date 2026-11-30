import React, { useState } from 'react';
import {
  ScrollView,
  View,
  RefreshControl,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Text from '../../components/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Plus,
  ChevronDown,
  ChevronUp,
  Wallet,
  ArrowUpRight,
} from 'lucide-react-native';
import useFinance from './useFinance';
import BalanceCard from './components/BalanceCard';
import IncomeSection from './components/IncomeSection';
import ReminderList from './components/ReminderList';
import MoneySetup from './components/MoneySetup';
import ManageMoney from './components/ManageMoney';
import SpendingReport from './components/SpendingReport';
import MonthSelector from '../expenses/components/MonthSelector';
import { localDate } from '../../utils/format';
import { colors } from '../../constants/theme';
export default function FinanceScreen({
  mode,
  month,
  onMonthChange,
  bottomPadding,
  revision,
  onChange,
  onAddExpense,
  addDisabled,
}) {
  const { data, error, busy, refreshing, mutate, reload } = useFinance(
    month,
    revision,
  );
  const [setup, setSetup] = useState(false),
    [manage, setManage] = useState(false);
  const today = localDate(),
    hour = new Date().getHours();
  const props = { mutate, busy, today, month, onChange };
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={reload}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={[s.content, { paddingBottom: bottomPadding }]}
      >
        <View style={s.header}>
          <View>
            <Text style={s.brand}>
              luma<Text style={{ color: '#87A979' }}>.</Text>
            </Text>
            <Text style={s.muted}>
              {mode === 'report'
                ? 'A clearer view of your money'
                : `Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}. Make room for more.`}
            </Text>
          </View>
          <View style={s.logo}>
            <Wallet size={22} color={colors.primary} />
          </View>
        </View>
        {mode === 'report' && <Text style={s.title}>Analytics</Text>}
        {mode === 'report' && (
          <MonthSelector month={month} onChange={onMonthChange} />
        )}
        {!!error && (
          <Text accessibilityRole="alert" style={{ color: colors.danger }}>
            {error} Pull down to retry. Cached figures may be out of date.
          </Text>
        )}
        {!data ? (
          <View style={{ padding: 40, gap: 14, alignItems: 'center' }}>
            <ActivityIndicator color={colors.primary} />
            <Text style={s.muted}>
              {error
                ? 'Your money is unavailable right now.'
                : 'Loading your money…'}
            </Text>
          </View>
        ) : mode === 'report' ? (
          <SpendingReport data={data} month={month} />
        ) : (
          <>
            <BalanceCard
              data={data}
              month={month}
              onMonthChange={onMonthChange}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add expense"
              disabled={addDisabled}
              onPress={onAddExpense}
              style={({ pressed }) => [
                s.add,
                { opacity: pressed || addDisabled ? 0.5 : 1 },
              ]}
            >
              <Plus size={20} color={colors.primary} />
              <Text style={s.addText}>Add expense</Text>
              <ArrowUpRight
                size={18}
                color={colors.primary}
                style={{ marginLeft: 'auto' }}
              />
            </Pressable>
            <IncomeSection data={data} {...props} />
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: setup }}
              onPress={() => setSetup(!setup)}
              style={s.tool}
            >
              <Text style={s.toolTitle}>Add income / salary</Text>
              <Plus size={20} color={colors.primary} />
            </Pressable>
            {setup && <MoneySetup section="income" {...props} />}
            <ReminderList
              items={
                data.expenseReminders ||
                data.reminders.filter((i) => i.kind !== 'salary')
              }
              {...props}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: manage }}
              onPress={() => setManage(!manage)}
              style={s.tool}
            >
              <Text style={s.toolTitle}>Add rent, bill or EMI</Text>
              <Plus size={20} color={colors.primary} />
            </Pressable>
            {manage && <MoneySetup section="expense" {...props} />}
            <ManageMoney data={data} {...props} />
            <Text style={[s.muted, { textAlign: 'center', marginTop: 6 }]}>
              A little clarity. Every day.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  content: {
    padding: 22,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  brand: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -1.5,
    color: colors.ink,
  },
  muted: { fontSize: 12, color: colors.muted, lineHeight: 19 },
  logo: {
    width: 44,
    height: 44,
    backgroundColor: colors.pale,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 30, fontWeight: '600', color: colors.ink },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.pale,
    borderRadius: 17,
    padding: 18,
    marginTop: -8,
  },
  addText: { fontSize: 16, fontWeight: '600', color: colors.primary },
  tools: {
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingTop: 8,
    gap: 8,
  },
  tool: {
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toolTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    marginBottom: 3,
  },
});
