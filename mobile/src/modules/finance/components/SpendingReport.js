import React from 'react';
import { View, StyleSheet } from 'react-native';
import Text from '../../../components/Typography';
import Svg, { Circle } from 'react-native-svg';
import MonthSelector from '../../expenses/components/MonthSelector';
import { money } from '../../../utils/format';
import { colors } from '../../../constants/theme';
const palette = [
  '#174D3C',
  '#428C68',
  '#83AB86',
  '#B5CC9C',
  '#9BADA2',
  '#D4DDD0',
];
export default function SpendingReport({ data, month, onMonthChange }) {
  const sorted = [...data.categories]
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total),
    savings = data.income - data.spent,
    circumference = 2 * Math.PI * 83;
  let offset = 0;
  return (
    <View style={{ gap: 24 }}>
      <View style={s.heading}>
        <Text style={s.title}>Your spending</Text>
        <MonthSelector month={month} onChange={onMonthChange} compact />
      </View>
      <View style={{ alignItems: 'center' }}>
        <View style={{ width: 220, height: 220 }}>
          <Svg width={220} height={220} viewBox="0 0 220 220">
            <Circle
              cx={110}
              cy={110}
              r={83}
              fill="none"
              stroke="#E8EDE2"
              strokeWidth={23}
            />
            {sorted.map((c, i) => {
              const length = data.spent
                  ? (c.total / data.spent) * circumference
                  : 0,
                start = offset;
              offset += length;
              return (
                <Circle
                  key={c.name}
                  cx={110}
                  cy={110}
                  r={83}
                  fill="none"
                  stroke={palette[i % palette.length]}
                  strokeWidth={23}
                  strokeDasharray={`${Math.max(0, length - 5)} ${circumference - Math.max(0, length - 5)}`}
                  strokeDashoffset={-start}
                  rotation={-90}
                  origin="110,110"
                  strokeLinecap="round"
                />
              );
            })}
          </Svg>
          <View style={s.center}>
            <Text adjustsFontSizeToFit numberOfLines={1} style={s.total}>
              {money(data.spent)}
            </Text>
            <Text style={s.muted}>Total spent</Text>
          </View>
        </View>
      </View>
      {!sorted.length && (
        <Text style={[s.muted, { textAlign: 'center' }]}>
          Add your first expense to see your spending breakdown.
        </Text>
      )}
      <View style={s.legend}>
        {sorted.map((c, i) => (
          <View key={c.name} style={s.category}>
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: palette[i % palette.length],
              }}
            />
            <Text style={[s.muted, { flex: 1, color: colors.ink }]}>
              {c.name}
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '600' }}>
              {data.spent ? Math.round((c.total / data.spent) * 100) : 0}%
            </Text>
          </View>
        ))}
      </View>
      <View style={s.stats}>
        {[
          ['Income', data.income],
          ['Net saved', savings],
        ].map(([label, value]) => (
          <View key={label} style={{ flex: 1, gap: 8 }}>
            <Text style={s.muted}>{label}</Text>
            <Text style={s.value}>{money(value)}</Text>
          </View>
        ))}
      </View>
      <View style={s.insight}>
        <Text style={s.title}>
          {savings < 0
            ? 'Time for a little review'
            : 'Make room for your goals'}
        </Text>
        <Text style={s.copy}>
          {savings < 0
            ? 'Recorded spending exceeds income this month. Review your expenses and check that all income is recorded.'
            : `After setting aside unpaid bills, you have ${money(data.balance - data.remaining)} available. Future income is not included.`}
        </Text>
      </View>
      <Text style={s.title}>Income history</Text>
      {!data.credits.length && (
        <Text style={s.muted}>Your recorded income will appear here.</Text>
      )}
      {data.credits.map((c) => (
        <View key={c._id} style={s.income}>
          <View style={{ flex: 1, gap: 5 }}>
            <Text style={{ fontSize: 15, fontWeight: '600' }}>{c.title}</Text>
            <Text style={s.muted}>
              {c.date}
              {c.deduction ? ` · Deducted ${money(c.deduction)}` : ''}
            </Text>
          </View>
          <Text style={{ fontWeight: '600', color: colors.primary }}>
            +{money(c.amount)}
          </Text>
        </View>
      ))}
    </View>
  );
}
const s = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.ink },
  muted: { fontSize: 12, color: colors.muted },
  center: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 28,
    right: 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  total: {
    fontSize: 29,
    fontWeight: '600',
    color: colors.ink,
    letterSpacing: -1,
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  category: {
    width: '46%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  stats: {
    flexDirection: 'row',
    padding: 22,
    backgroundColor: 'white',
    borderRadius: 20,
    gap: 20,
  },
  value: { fontSize: 23, fontWeight: '600', color: colors.ink },
  insight: {
    backgroundColor: colors.pale,
    padding: 22,
    borderRadius: 20,
    gap: 10,
  },
  copy: { fontSize: 13, color: colors.muted, lineHeight: 21 },
  income: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 17,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
});
