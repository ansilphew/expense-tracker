import React from 'react';
import DatePicker from '../../../components/DatePicker';
import { View, StyleSheet } from 'react-native';
import Text from '../../../components/Typography';
import { Wallet, ArrowDownLeft, ArrowUpRight } from 'lucide-react-native';
import { money } from '../../../utils/format';
export default function BalanceCard({ data, month, onMonthChange }) {
  return (
    <View style={s.card}>
      <View style={s.heading}>
        <Wallet size={18} color="#C4DBAE" />
        <Text style={s.label}>Available balance</Text>
        <View style={s.dot} />
      </View>
      <View style={{ marginTop: 14 }}>
        <DatePicker
          label=""
          value={month}
          monthOnly
          compact
          onChange={onMonthChange}
        />
      </View>
      <Text adjustsFontSizeToFit numberOfLines={1} style={s.amount}>
        {money(data.balance)}
      </Text>
      <Text style={s.caption}>Your money, a little clearer.</Text>
      <View style={s.row}>
        <View style={s.stat}>
          <View style={s.heading}>
            <ArrowDownLeft size={14} color="#C4DBAE" />
            <Text style={s.small}>Paid this month</Text>
          </View>
          <Text style={s.value}>{money(data.paid)}</Text>
        </View>
        <View
          style={[
            s.stat,
            { borderLeftWidth: 1, borderColor: '#ffffff25', paddingLeft: 20 },
          ]}
        >
          <View style={s.heading}>
            <ArrowUpRight size={14} color="#C4DBAE" />
            <Text style={s.small}>Left to pay</Text>
          </View>
          <Text style={s.value}>{money(data.remaining)}</Text>
        </View>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  card: { backgroundColor: '#174D3C', borderRadius: 26, padding: 24 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { color: '#E5EDDF', fontSize: 14 },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C4DBAE',
    marginLeft: 'auto',
  },
  amount: {
    color: 'white',
    fontSize: 44,
    fontWeight: '600',
    letterSpacing: -1.6,
    marginTop: 12,
  },
  caption: { color: '#A9C2B2', fontSize: 12, marginTop: 5 },
  row: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#ffffff25',
    paddingTop: 18,
    marginTop: 24,
  },
  stat: { flex: 1, gap: 7 },
  small: { color: '#BDD0C2', fontSize: 11 },
  value: { color: 'white', fontWeight: '600', fontSize: 17 },
});
