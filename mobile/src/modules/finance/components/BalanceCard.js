import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Wallet } from 'lucide-react-native';
import { money } from '../../../utils/format';
export default function BalanceCard({ data }) {
  return (
    <View style={s.card}>
      <Wallet color="white" size={25} />
      <Text style={s.label}>AVAILABLE BALANCE</Text>
      <Text style={s.amount}>{money(data.balance)}</Text>
      <View style={s.row}>
        <Text style={s.small}>Paid this month {money(data.paid)}</Text>
        <Text style={s.small}>Left to pay {money(data.remaining)}</Text>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: '#9B72EF', borderRadius: 28, padding: 24, gap: 14 },
  label: { color: '#F1E9FF', fontSize: 11, letterSpacing: 1.5 },
  amount: { color: 'white', fontSize: 36, fontWeight: '700' },
  row: { borderTopWidth: 1, borderColor: '#ffffff40', paddingTop: 16, gap: 8 },
  small: { color: 'white', fontSize: 12 },
});
