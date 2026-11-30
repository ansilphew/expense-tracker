import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { ArrowUpFromLine, ArrowDownToLine } from 'lucide-react-native';
import Text from '../../components/Typography';
import { money } from '../../utils/format';
import { colors } from '../../constants/theme';
export default function TransactionCard({ item, onPress }) {
  const income = item.type === 'income',
    Icon = income ? ArrowDownToLine : ArrowUpFromLine;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${income ? 'Income' : 'Expense'}: ${item.title}, ${money(item.amount)}, ${item.date}`}
      onPress={onPress}
      style={({ pressed }) => [s.card, pressed && { opacity: 0.65 }]}
    >
      <View
        style={[s.icon, { backgroundColor: income ? colors.pale : '#F2F2EB' }]}
      >
        <Icon size={21} color={income ? colors.primary : colors.muted} />
      </View>
      <View style={s.info}>
        <Text numberOfLines={1} style={s.title}>
          {item.title}
        </Text>
        <Text numberOfLines={1} style={s.meta}>
          {item.categoryName || (income ? 'Income' : 'Expense')}
        </Text>
      </View>
      <View style={s.right}>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[s.amount, income && { color: colors.primary }]}
        >
          {income ? '+' : '−'}
          {money(item.amount)}
        </Text>
        <Text style={s.meta}>
          {new Date(`${item.date}T12:00:00`).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
          })}
        </Text>
      </View>
    </Pressable>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 88,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 7, minWidth: 0 },
  title: { fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 11, color: colors.muted },
  right: { alignItems: 'flex-end', gap: 7, maxWidth: '43%' },
  amount: { fontSize: 16, fontWeight: '600' },
});
