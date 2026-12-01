import GoalsSection from '../goals/GoalsSection';
import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Text from '../../components/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  SlidersHorizontal,
  Repeat,
  ChevronRight,
} from 'lucide-react-native';
import useFinance from './useFinance';
import BalanceCard from './components/BalanceCard';
import ReminderList from './components/ReminderList';
import MoneySetup from './components/MoneySetup';
import { ManageMoneyModal } from './components/ManageMoney';
import SpendingReport from './components/SpendingReport';
import Sheet from '../../components/Sheet';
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
  const { data, error, busy, mutate, reload } = useFinance(
    month,
    revision,
  );
  const [modal, setModal] = useState(null);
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
        refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor={colors.primary} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.content, { paddingBottom: bottomPadding }]}
      >
        {mode === 'report' || mode === 'goals' ? (
          <View style={s.reportHeader}>
            <Text style={s.reportTitle}>{mode === 'goals' ? 'Goals' : 'Analytics'}</Text>
          </View>
        ) : (
          <View style={s.header}>
            <View>
              <Text style={s.brand}>
                luma<Text style={{ color: '#87A979' }}>.</Text>
              </Text>
              <Text style={s.muted}>
                {`Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}. Make room for more.`}
              </Text>
            </View>
            <View style={s.logo}>
              <Wallet size={22} color={colors.primary} />
            </View>
          </View>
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
        ) : mode === 'goals' ? (
          <GoalsSection data={data} mutate={mutate} busy={busy} error={error} onChange={onChange} />
        ) : mode === 'report' ? (
          <SpendingReport
            data={data}
            month={month}
            onMonthChange={onMonthChange}
          />
        ) : (
          <>
            <BalanceCard
              data={data}
              month={month}
              onMonthChange={onMonthChange}
            />
            <View style={s.quickRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add expense"
                disabled={addDisabled}
                onPress={onAddExpense}
                style={({ pressed }) => [
                  s.quickCard,
                  { opacity: pressed || addDisabled ? 0.6 : 1 },
                ]}
              >
                <View style={s.quickIcon}>
                  <ArrowUpRight size={20} color={colors.primary} />
                </View>
                <Text style={s.quickTitle}>Expense</Text>
                <Text style={s.quickSub}>Log spending</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add income"
                onPress={() => setModal('income')}
                style={({ pressed }) => [
                  s.quickCard,
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <View style={s.quickIcon}>
                  <ArrowDownLeft size={20} color={colors.primary} />
                </View>
                <Text style={s.quickTitle}>Income</Text>
                <Text style={s.quickSub}>Salary or credit</Text>
              </Pressable>
            </View>
            <ReminderList items={data.reminders} {...props} />
            <View style={s.actionCards}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Manage income and expense"
                onPress={() => setModal('manage')}
                style={({ pressed }) => [
                  s.actionCard,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <View style={s.actionIcon}>
                  <SlidersHorizontal size={19} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.actionTitle}>Manage income & expense</Text>
                  <Text style={s.actionSub}>Edit or cancel saved items</Text>
                </View>
                <ChevronRight size={18} color={colors.muted} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add rent, bill or EMI"
                onPress={() => setModal('expense')}
                style={({ pressed }) => [
                  s.actionCard,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <View style={s.actionIcon}>
                  <Repeat size={19} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.actionTitle}>Add rent, bill or EMI</Text>
                  <Text style={s.actionSub}>Set up recurring payments</Text>
                </View>
                <ChevronRight size={18} color={colors.muted} />
              </Pressable>
            </View>
            <Text style={[s.muted, { textAlign: 'center', marginTop: 6 }]}>
              A little clarity. Every day.
            </Text>
          </>
        )}
      </ScrollView>
      {modal === 'income' && (
        <Sheet
          title="Add income"
          onClose={() => setModal(null)}
          busy={busy}
        >
          <MoneySetup
            section="income"
            inModal
            onDone={() => setModal(null)}
            {...props}
          />
        </Sheet>
      )}
      {modal === 'expense' && (
        <Sheet
          title="Add rent, bill or EMI"
          onClose={() => setModal(null)}
          busy={busy}
        >
          <MoneySetup
            section="expense"
            inModal
            onDone={() => setModal(null)}
            {...props}
          />
        </Sheet>
      )}
      {modal === 'manage' && data && (
        <ManageMoneyModal
          data={data}
          onClose={() => setModal(null)}
          {...props}
        />
      )}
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
  reportHeader: {
    alignItems: 'flex-start',
  },
  reportTitle: {
    fontSize: 26,
    fontWeight: '600',
    color: colors.ink,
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
  quickRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.pale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 2,
  },
  quickSub: {
    fontSize: 12,
    color: colors.muted,
  },
  actionCards: {
    gap: 12,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.pale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  actionSub: {
    fontSize: 12,
    color: colors.muted,
  },
});
