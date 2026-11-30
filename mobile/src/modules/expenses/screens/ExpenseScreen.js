import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowDownUp } from 'lucide-react-native';
import Text from '../../../components/Typography';
import Button from '../../../components/Button';
import DatePicker from '../../../components/DatePicker';
import useActivity from '../../activity/useActivity';
import TransactionCard from '../../activity/TransactionCard';
import IncomeDetails from '../../activity/IncomeDetails';
import { colors } from '../../../constants/theme';
export default function ExpenseScreen({
  month,
  onMonthChange,
  onEdit,
  bottomPadding,
  revision,
  onBack,
}) {
  const [filter, setFilter] = useState('all'),
    [income, setIncome] = useState(null);
  const { data, loading, error, reload, loadMore } = useActivity({
    month,
    type: filter,
    revision,
  });
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={s.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.content, { paddingBottom: bottomPadding }]}
      >
        <View style={s.header}>
          <Text style={s.heading}>My transactions</Text>
        </View>
        <View style={s.filters}>
          {[
            ['all', 'All'],
            ['income', 'Income'],
            ['expense', 'Expenses'],
          ].map(([id, label]) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === id }}
              onPress={() => setFilter(id)}
              style={[s.chip, filter === id && s.selected]}
            >
              <Text style={[s.filterText, filter === id && { color: 'white' }]}>
                {label}
              </Text>
            </Pressable>
          ))}
          <View style={s.monthIcon}>
            <DatePicker
              label=""
              value={month}
              monthOnly
              iconOnly
              onChange={onMonthChange}
            />
          </View>
        </View>
        {!!error && (
          <View style={{ gap: 12 }}>
            <Text accessibilityRole="alert" style={{ color: colors.danger }}>
              {error}
            </Text>
            <Button title="Try again" secondary onPress={reload} />
          </View>
        )}
        {loading && !data && (
          <ActivityIndicator color={colors.primary} style={{ padding: 30 }} />
        )}
        {data?.items.map((item) => (
          <TransactionCard
            key={`${item.type}-${item._id}`}
            item={item}
            onPress={() =>
              item.type === 'expense' ? onEdit(item) : setIncome(item)
            }
          />
        ))}
        {data && !data.items.length && !error && (
          <View style={s.empty}>
            <ArrowDownUp size={30} color={colors.primary} />
            <Text style={{ fontSize: 18, fontWeight: '600' }}>
              No transactions yet
            </Text>
            <Text style={s.muted}>
              Your{' '}
              {filter === 'all'
                ? 'income and expenses'
                : filter === 'income'
                  ? 'income'
                  : 'expenses'}{' '}
              for this month will appear here.
            </Text>
          </View>
        )}
        {data?.hasMore && (
          <Button
            title="Load more transactions"
            secondary
            loading={loading}
            onPress={loadMore}
          />
        )}
      </ScrollView>
      {income && (
        <IncomeDetails item={income} onClose={() => setIncome(null)} />
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: {
    padding: 22,
    gap: 14,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  heading: { fontSize: 26, fontWeight: '600', color: colors.ink },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    marginBottom: 10,
  },
  chip: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: 'white',
  },
  monthIcon: { marginLeft: 'auto' },
  selected: { backgroundColor: colors.primary },
  filterText: { fontSize: 14, fontWeight: '600' },
  empty: { alignItems: 'center', padding: 30, gap: 14 },
  muted: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 20,
    textAlign: 'center',
  },
});
