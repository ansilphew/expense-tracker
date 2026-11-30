import React from 'react';
import { View, Text } from 'react-native';
import { money } from '../../../utils/format';
export default function SpendingReport({ data }) {
  const sorted = [...data.categories].sort((a, b) => b.total - a.total);
  const savings = data.income - data.spent;
  return (
    <View style={{ gap: 18 }}>
      <Text style={{ fontSize: 24, fontWeight: '700' }}>Your money report</Text>
      <View style={{ padding: 20, backgroundColor: 'white', borderRadius: 22, gap: 12 }}>
        <Text>Income {money(data.income)}</Text>
        <Text>Expenses {money(data.spent)}</Text>
        <Text style={{ fontWeight: '700' }}>Net saved {money(savings)}</Text>
        <Text style={{ color: '#817A8D' }}>
          Savings rate:{' '}
          {data.income
            ? `${Math.round((savings / data.income) * 100)}%`
            : 'Add income to calculate'}
        </Text>
      </View>
      {sorted.map((c) => (
        <View
          key={c.name}
          style={{ gap: 10, padding: 18, backgroundColor: 'white', borderRadius: 18 }}
        >
          <Text>
            {c.name} · {money(c.total)}
          </Text>
          <View style={{ height: 7, backgroundColor: '#F0E8FC', borderRadius: 5 }}>
            <View
              style={{
                height: 7,
                width: `${data.spent ? (c.total / data.spent) * 100 : 0}%`,
                backgroundColor: '#A580F4',
                borderRadius: 5,
              }}
            />
          </View>
        </View>
      ))}
      <View style={{ padding: 20, backgroundColor: '#EFE7FD', borderRadius: 22, gap: 12 }}>
        <Text style={{ fontWeight: '700' }}>A little more room to save</Text>
        <Text>
          {sorted.length
            ? `${sorted[0].name} is your largest spending category. Review those purchases first; the app cannot determine which were unnecessary.`
            : 'Record expenses to see your spending pattern.'}
        </Text>
        <Text>
          {savings < 0
            ? 'Spending exceeds recorded income this month. Review flexible spending and check that all income is recorded.'
            : `After reserving unpaid bills, your current balance leaves ${money(data.balance - data.remaining)}. This excludes future income and unrecorded expenses.`}
        </Text>
      </View>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Income history</Text>
      {data.credits.map((c) => (
        <Text key={c._id}>
          {c.date} · {c.title} +{money(c.amount)}
        </Text>
      ))}
    </View>
  );
}
