import React from 'react';
import { View } from 'react-native';
import Sheet from '../../components/Sheet';
import Text from '../../components/Typography';
import { money } from '../../utils/format';
import { colors } from '../../constants/theme';
export default function IncomeDetails({ item, onClose }) {
  return (
    <Sheet title={item.title} onClose={onClose}>
      <Text style={{ fontSize: 34, fontWeight: '600', color: colors.primary }}>
        +{money(item.amount)}
      </Text>
      <Text style={{ color: colors.muted }}>
        Received{' '}
        {new Date(`${item.date}T12:00:00`).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}
      </Text>
      {item.grossAmount !== undefined && (
        <View style={{ gap: 12 }}>
          <Text>Salary amount · {money(item.grossAmount)}</Text>
          <Text>Deduction · {money(item.deduction)}</Text>
        </View>
      )}
      <Text style={{ fontSize: 12, color: colors.muted }}>
        Manage this entry from Home → Manage saved entries.
      </Text>
    </Sheet>
  );
}
