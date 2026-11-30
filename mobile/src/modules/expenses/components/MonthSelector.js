import DatePicker from '../../../components/DatePicker';
import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Text from '../../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { monthLabel, shiftMonth } from '../../../utils/format';
import { colors } from '../../../constants/theme';
export default function MonthSelector({ month, onChange }) {
  return (
    <View style={styles.row}>
      {[-1, 1].map((direction, index) => (
        <React.Fragment key={direction}>
          {index === 1 && (
            <DatePicker label="" value={month} monthOnly onChange={onChange} />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={direction < 0 ? 'Previous month' : 'Next month'}
            onPress={() => onChange(shiftMonth(month, direction))}
            style={styles.arrow}
          >
            <Ionicons
              name={direction < 0 ? 'chevron-back' : 'chevron-forward'}
              size={18}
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
    justifyContent: 'space-between',
    marginVertical: 2,
  },
  label: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  arrow: {
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
