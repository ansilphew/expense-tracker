import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../constants/theme';
import Button from '../../../components/Button';
import SummaryCard from '../components/SummaryCard';
import MonthSelector from '../components/MonthSelector';
import CategoryBreakdown from '../components/CategoryBreakdown';
import ExpenseItem from '../components/ExpenseItem';
export default function ExpenseScreen({
  mode = 'home',
  month,
  onMonthChange,
  data,
  onEdit,
  bottomPadding,
}) {
  const [filter, setFilter] = useState('all');
  const { expenses, summary, categories, loading, error, reload } = data;
  const visibleExpenses = expenses.filter((item) => filter === 'all' || item.category === filter);
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.primary} />
          }
        >
          <View style={styles.header}>
            <View style={styles.brand}>
              <View style={styles.logo}>
                <Ionicons name="wallet-outline" size={23} color="white" />
              </View>
              <Text style={styles.brandText}>
                Luma<Text style={{ color: '#74A78B' }}>.</Text>
              </Text>
            </View>
            <View style={styles.personal}>
              <Ionicons name="person-outline" size={15} color={colors.primary} />
              <Text style={styles.personalText}>Personal</Text>
            </View>
          </View>
          <Text style={styles.eyebrow}>
            {mode === 'report'
              ? 'UNDERSTAND YOUR SPENDING'
              : mode === 'history'
                ? 'EVERY EXPENSE, IN ONE PLACE'
                : 'YOUR MONEY, AT A GLANCE'}
          </Text>
          <Text style={styles.title}>
            {mode === 'report'
              ? 'Spending report'
              : mode === 'history'
                ? 'Your history'
                : 'Small spends.\nClearer picture.'}
          </Text>
          <Text style={styles.subtitle}>Make room for what matters.</Text>
          <MonthSelector month={month} onChange={onMonthChange} />
          {error ? (
            <View style={styles.state}>
              <Ionicons name="cloud-offline-outline" size={32} color={colors.muted} />
              <Text style={styles.stateTitle}>Couldn’t load your expenses</Text>
              <Text style={styles.stateText}>{error}</Text>
              <Button title="Try again" onPress={reload} />
            </View>
          ) : loading && !summary ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ padding: 60 }} />
          ) : (
            <>
              {mode !== 'history' && <SummaryCard summary={summary} />}
              {mode !== 'history' && <CategoryBreakdown summary={summary} />}
              {mode === 'report' && !summary?.count && (
                <View style={styles.state}>
                  <Text style={styles.stateTitle}>No spending to report</Text>
                  <Text style={styles.stateText}>Add an expense or choose a different month.</Text>
                </View>
              )}
              {mode !== 'report' && (
                <>
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Transactions</Text>
                    <Text style={styles.count}>{visibleExpenses.length} shown</Text>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filters}
                  >
                    {[{ id: 'all', name: 'All expenses' }, ...categories].map((item) => (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: filter === item.id }}
                        key={item.id}
                        onPress={() => setFilter(item.id)}
                        style={[styles.filter, filter === item.id && styles.activeFilter]}
                      >
                        <Text style={[styles.filterText, filter === item.id && { color: 'white' }]}>
                          {item.name}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  {visibleExpenses.length ? (
                    visibleExpenses.map((expense) => (
                      <ExpenseItem
                        key={expense._id}
                        expense={expense}
                        category={categories.find((item) => item.id === expense.category)}
                        onPress={() => onEdit(expense)}
                      />
                    ))
                  ) : (
                    <View style={styles.state}>
                      <Ionicons name="leaf-outline" size={34} color={colors.primary} />
                      <Text style={styles.stateTitle}>A fresh start</Text>
                      <Text style={styles.stateText}>
                        {filter === 'all'
                          ? 'No expenses this month. Add your first one below.'
                          : 'No expenses in this category.'}
                      </Text>
                    </View>
                  )}
                  {expenses.length === 1000 && (
                    <Text style={styles.stateText}>
                      Showing the latest 1,000 transactions. Monthly totals include all expenses.
                    </Text>
                  )}
                </>
              )}
            </>
          )}
          <Text style={styles.footer}>A little awareness goes a long way.</Text>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center' },
  content: { padding: 24, paddingBottom: 10 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 36,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { color: colors.ink, fontSize: 29, fontWeight: '800', letterSpacing: -1 },
  personal: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: colors.pale,
    borderRadius: 20,
    padding: 10,
  },
  personalText: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  eyebrow: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginBottom: 12,
  },
  title: { fontSize: 34, lineHeight: 41, color: colors.ink, fontWeight: '700', letterSpacing: -1 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 12 },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 30,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.ink },
  count: { fontSize: 12, color: colors.muted },
  filters: { gap: 8, paddingBottom: 10 },
  filter: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeFilter: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  state: { padding: 30, alignItems: 'center', gap: 14 },
  stateTitle: { color: colors.ink, fontSize: 17, fontWeight: '600' },
  stateText: { color: colors.muted, fontSize: 13, lineHeight: 21, textAlign: 'center' },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 11, marginVertical: 26 },
});
