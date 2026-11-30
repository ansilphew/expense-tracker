import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Plus,
} from 'lucide-react-native';
import Text from '../../components/Typography';
import Button from '../../components/Button';
import useActivity from '../activity/useActivity';
import TransactionCard from '../activity/TransactionCard';
import IncomeDetails from '../activity/IncomeDetails';
import { colors } from '../../constants/theme';
import { localDate, shiftMonth, monthLabel, money } from '../../utils/format';
export default function CalendarScreen({
  bottomPadding,
  revision,
  onEdit,
  onAddExpense,
  addDisabled,
}) {
  const insets = useSafeAreaInsets();
  const today = localDate(),
    [selected, setSelected] = useState(today),
    [income, setIncome] = useState(null);
  const month = selected.slice(0, 7),
    year = Number(month.slice(0, 4)),
    m = Number(month.slice(5));
  const first = (new Date(year, m - 1, 1).getDay() + 6) % 7,
    days = new Date(year, m, 0).getDate();
  const { data, loading, error, reload, loadMore } = useActivity({
    month,
    date: selected,
    revision,
  });
  const changeMonth = (step) => {
    const next = shiftMonth(month, step);
    setSelected(next === today.slice(0, 7) ? today : `${next}-01`);
  };
  const label =
    selected === today
      ? 'Today'
      : new Date(`${selected}T12:00:00`).toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
        });
  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={{ flex: 1, backgroundColor: colors.primary }}
    >
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
      >
        <View style={[s.top, { paddingTop: 22 + insets.top }]}>
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 560 420"
              preserveAspectRatio="xMidYMid slice"
            >
              <Circle cx="485" cy="35" r="145" fill="#285E48" />
              <Circle cx="55" cy="360" r="150" fill="#356B50" />
            </Svg>
          </View>
          <View style={s.header}>
            <Text style={s.title}>Calendar</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelected(localDate())}
              style={s.today}
            >
              <Text
                style={{ color: '#E5EDDF', fontSize: 12, fontWeight: '600' }}
              >
                Today
              </Text>
            </Pressable>
          </View>
          <View style={s.totals}>
            {[
              ['expense', 'Spent'],
              ['income', 'Received'],
            ].map(([key, title]) => (
              <View key={key} style={s.total}>
                <Text style={s.caption}>{title} · selected day</Text>
                <Text numberOfLines={1} adjustsFontSizeToFit style={s.amount}>
                  {data ? money(data.totals[key]) : '—'}
                </Text>
              </View>
            ))}
          </View>
          <View style={s.month}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous calendar month"
              onPress={() => changeMonth(-1)}
              style={s.arrow}
            >
              <ChevronLeft color="white" size={21} />
            </Pressable>
            <Text style={{ color: 'white', fontSize: 19, fontWeight: '600' }}>
              {monthLabel(month)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next calendar month"
              onPress={() => changeMonth(1)}
              style={s.arrow}
            >
              <ChevronRight color="white" size={21} />
            </Pressable>
          </View>
          <View style={s.grid}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
              <Text key={i} style={s.week}>
                {day}
              </Text>
            ))}
          </View>
          <View style={s.grid}>
            {Array.from({ length: first }, (_, i) => (
              <View key={`blank-${i}`} style={s.cell} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const date = `${month}-${String(i + 1).padStart(2, '0')}`,
                active = date === selected,
                entry = data?.days[date];
              return (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  accessibilityLabel={date}
                  accessibilityState={{ selected: active }}
                  onPress={() => setSelected(date)}
                  style={s.cell}
                >
                  <View
                    style={[
                      s.day,
                      active && s.active,
                      !active && date === today && s.current,
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? colors.primary : '#E7EFE8',
                        fontWeight: active ? '700' : '400',
                        fontSize: 14,
                      }}
                    >
                      {i + 1}
                    </Text>
                    <View style={s.dots}>
                      {!!entry?.expenseCount && (
                        <View
                          style={[
                            s.dot,
                            {
                              backgroundColor: active
                                ? colors.primary
                                : '#D7C69B',
                            },
                          ]}
                        />
                      )}
                      {!!entry?.incomeCount && (
                        <View
                          style={[
                            s.dot,
                            { backgroundColor: active ? '#6F9161' : '#AACA95' },
                          ]}
                        />
                      )}
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
          <View style={s.legend}>
            <View style={[s.dot, { backgroundColor: '#D7C69B' }]} />
            <Text style={s.legendText}>Expense</Text>
            <View
              style={[s.dot, { backgroundColor: '#AACA95', marginLeft: 12 }]}
            />
            <Text style={s.legendText}>Income</Text>
          </View>
        </View>
        <View style={[s.agenda, { paddingBottom: bottomPadding }]}>
          <View style={s.agendaHeading}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={s.dayTitle}>{label}</Text>
              <Text style={{ fontSize: 12, color: colors.muted }}>
                {data
                  ? `${data.totals.expenseCount + data.totals.incomeCount} transactions`
                  : 'Loading transactions…'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add expense for selected day"
              disabled={addDisabled}
              onPress={() => onAddExpense(selected)}
              style={[s.add, addDisabled && { opacity: 0.4 }]}
            >
              <Plus size={21} color={colors.primary} />
            </Pressable>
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
            <ActivityIndicator color={colors.primary} style={{ padding: 24 }} />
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
              <CalendarDays size={28} color={colors.primary} />
              <Text style={{ fontSize: 17, fontWeight: '600' }}>
                A quiet day
              </Text>
              <Text
                style={{
                  color: colors.muted,
                  fontSize: 13,
                  textAlign: 'center',
                  lineHeight: 20,
                }}
              >
                No expenses or income recorded for this day.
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
        </View>
      </ScrollView>
      {income && (
        <IncomeDetails item={income} onClose={() => setIncome(null)} />
      )}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  content: { maxWidth: 560, width: '100%', alignSelf: 'center', flexGrow: 1 },
  top: { padding: 22, paddingBottom: 20, overflow: 'hidden' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: { fontSize: 26, fontWeight: '600', color: 'white' },
  today: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF15',
  },
  totals: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF0D',
    borderRadius: 16,
    padding: 12,
    gap: 16,
    marginBottom: 16,
  },
  total: { flex: 1, gap: 4 },
  caption: { color: '#BBD0C1', fontSize: 10 },
  amount: { fontSize: 20, color: 'white', fontWeight: '600' },
  month: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  arrow: { padding: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  week: {
    width: '14.2857%',
    color: '#A8C2B0',
    fontSize: 11,
    textAlign: 'center',
    paddingVertical: 8,
  },
  cell: {
    width: '14.2857%',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 36,
    height: 36,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  active: { backgroundColor: '#E4EDD9' },
  current: { borderWidth: 1, borderColor: '#ABC69B' },
  dots: { position: 'absolute', bottom: 4, flexDirection: 'row', gap: 3 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
  },
  legendText: { fontSize: 10, color: '#BBD0C1' },
  agenda: {
    flex: 1,
    backgroundColor: colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 22,
    gap: 14,
    minHeight: 270,
  },
  agendaHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  dayTitle: { fontSize: 22, fontWeight: '600' },
  add: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.pale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', padding: 25, gap: 12 },
});
