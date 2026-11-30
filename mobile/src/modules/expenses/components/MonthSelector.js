import DatePicker from '../../../components/DatePicker';
import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { shiftMonth } from '../../../utils/format';
import { colors } from '../../../constants/theme';
export default function MonthSelector({ month, onChange, compact = false }) {
  return (
    <View style={[styles.row, compact && styles.compactRow]}>
      {[-1, 1].map((direction, index) => (
        <React.Fragment key={direction}>
          {index === 1 && (
            <DatePicker
              label=""
              value={month}
              monthOnly
              plain
              compact={compact}
              onChange={onChange}
            />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={direction < 0 ? 'Previous month' : 'Next month'}
            hitSlop={10}
            onPress={() => onChange(shiftMonth(month, direction))}
            style={[styles.arrow, compact && styles.compactArrow]}
          >
            <Ionicons
              name={direction < 0 ? 'chevron-back' : 'chevron-forward'}
              size={compact ? 16 : 20}
              color={colors.ink}
            />
          </Pressable>
        </React.Fragment>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 4,
  },
  compactRow: {
    gap: 4,
    marginVertical: 0,
  },
  arrow: {
    padding: 6,
  },
  compactArrow: {
    padding: 2,
  },
});
