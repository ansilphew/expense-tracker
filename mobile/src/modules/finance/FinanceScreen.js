import ManageMoney from './components/ManageMoney';
import React from 'react';
import AnimatedSection from '../../components/AnimatedSection';
import { ScrollView, View, Text, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import useFinance from './useFinance';
import BalanceCard from './components/BalanceCard';
import QuickExpense from './components/QuickExpense';
import ReminderList from './components/ReminderList';
import MoneySetup from './components/MoneySetup';
import SpendingReport from './components/SpendingReport';
import MonthSelector from '../expenses/components/MonthSelector';
import { localDate } from '../../utils/format';
export default function FinanceScreen({
  mode,
  month,
  onMonthChange,
  bottomPadding,
  revision,
  onChange,
}) {
  const { data, error, busy, mutate, reload } = useFinance(month, revision);
  const today = localDate();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: '#F8F7FB' }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={busy} onRefresh={reload} />}
        contentContainerStyle={{
          padding: 22,
          paddingBottom: bottomPadding,
          maxWidth: 600,
          width: '100%',
          alignSelf: 'center',
          gap: 22,
        }}
      >
        <Text style={{ fontSize: 30, fontWeight: '800', color: '#292232' }}>
          Luma<Text style={{ color: '#A580F4' }}>.</Text>
        </Text>
        <MonthSelector month={month} onChange={onMonthChange} />
        {!!error && (
          <Text accessibilityRole="alert" style={{ color: '#B34343' }}>
            {error} Pull down to retry. Cached figures may be out of date.
          </Text>
        )}
        {!data ? (
          <Text>Loading your money…</Text>
        ) : mode === 'report' ? (
          <SpendingReport data={data} />
        ) : (
          <>
            <AnimatedSection>
              <BalanceCard data={data} />
            </AnimatedSection>
            <AnimatedSection delay={40}>
              <QuickExpense {...{ mutate, busy, today, onChange }} />
            </AnimatedSection>
            <ReminderList items={data.reminders} {...{ mutate, busy, today, month, onChange }} />
            <MoneySetup {...{ mutate, busy, today, month, onChange }} />
            <ManageMoney data={data} {...{ mutate, busy, month, onChange }} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
