import React, { useState } from 'react';
import { Modal, Pressable, View, StyleSheet } from 'react-native';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react-native';
import Text from './Typography';
import { colors } from '../constants/theme';
import { localDate, monthLabel, shiftMonth } from '../utils/format';
export default function DatePicker({
  label = 'Date',
  value,
  onChange,
  monthOnly = false,
  disabled = false,
  compact = false,
}) {
  const [open, setOpen] = useState(false),
    [visible, setVisible] = useState((value || localDate()).slice(0, 7));
  const year = Number(visible.slice(0, 4)),
    month = Number(visible.slice(5, 7));
  const first = new Date(year, month - 1, 1).getDay(),
    days = new Date(year, month, 0).getDate();
  const select = (date) => {
    onChange(date);
    setOpen(false);
  };
  return (
    <View style={{ gap: 8 }}>
      {!!label && <Text style={s.label}>{label}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label || 'Choose month'}
        disabled={disabled}
        onPress={() => {
          setVisible((value || localDate()).slice(0, 7));
          setOpen(true);
        }}
        style={[s.field, compact && s.compact]}
      >
        {!compact && <CalendarDays size={19} color={colors.primary} />}
        <Text style={compact ? s.compactText : { flex: 1 }}>
          {monthOnly
            ? monthLabel(value)
            : new Date((value || localDate()) + 'T12:00:00').toLocaleDateString(
                'en-IN',
                { day: 'numeric', month: 'short', year: 'numeric' },
              )}
        </Text>
        <ChevronRight
          size={compact ? 14 : 17}
          color={compact ? '#C4DBAE' : colors.muted}
          style={compact && { transform: [{ rotate: '90deg' }] }}
        />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={s.overlay}>
          <View style={s.calendar} accessibilityViewIsModal>
            <View style={s.row}>
              <Text style={s.title}>{monthOnly ? 'Choose month' : label}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close calendar"
                onPress={() => setOpen(false)}
                style={s.control}
              >
                <X size={22} color={colors.ink} />
              </Pressable>
            </View>
            <View style={s.row}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  monthOnly ? 'Previous year' : 'Previous calendar month'
                }
                onPress={() =>
                  setVisible(shiftMonth(visible, monthOnly ? -12 : -1))
                }
                style={s.control}
              >
                <ChevronLeft color={colors.primary} size={22} />
              </Pressable>
              <Text style={s.label}>
                {monthOnly ? year : monthLabel(visible)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  monthOnly ? 'Next year' : 'Next calendar month'
                }
                onPress={() =>
                  setVisible(shiftMonth(visible, monthOnly ? 12 : 1))
                }
                style={s.control}
              >
                <ChevronRight color={colors.primary} size={22} />
              </Pressable>
            </View>
            {monthOnly ? (
              <View style={s.grid}>
                {Array.from({ length: 12 }, (_, i) => {
                  const date = `${year}-${String(i + 1).padStart(2, '0')}`;
                  return (
                    <Pressable
                      key={date}
                      accessibilityRole="button"
                      accessibilityLabel={monthLabel(date)}
                      accessibilityState={{ selected: value === date }}
                      onPress={() => select(date)}
                      style={[s.month, value === date && s.selected]}
                    >
                      <Text style={value === date && { color: 'white' }}>
                        {new Date(year, i, 1).toLocaleDateString('en-IN', {
                          month: 'short',
                        })}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <>
                <View style={s.grid}>
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <Text key={i} style={s.week}>
                      {d}
                    </Text>
                  ))}
                </View>
                <View style={s.grid}>
                  {Array.from({ length: first }, (_, i) => (
                    <View key={'blank' + i} style={s.day} />
                  ))}
                  {Array.from({ length: days }, (_, i) => {
                    const date = `${visible}-${String(i + 1).padStart(2, '0')}`;
                    return (
                      <Pressable
                        key={date}
                        accessibilityRole="button"
                        accessibilityLabel={date}
                        accessibilityState={{ selected: date === value }}
                        onPress={() => select(date)}
                        style={[s.day, date === value && s.selected]}
                      >
                        <Text style={date === value && { color: 'white' }}>
                          {i + 1}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                select(monthOnly ? localDate().slice(0, 7) : localDate())
              }
              style={s.today}
            >
              <Text style={{ color: colors.primary, fontWeight: '600' }}>
                {monthOnly ? 'This month' : 'Today'}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const s = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
    minHeight: 48,
  },
  compact: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF14',
    borderWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 44,
    borderRadius: 22,
    gap: 6,
  },
  compactText: { color: '#E5EDDF', fontSize: 12, fontWeight: '600' },
  overlay: {
    flex: 1,
    backgroundColor: '#10271F66',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  calendar: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.background,
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: { fontSize: 20, fontWeight: '600' },
  control: { padding: 10, minHeight: 44, minWidth: 44, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  week: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 12,
    color: colors.muted,
    paddingVertical: 8,
  },
  day: {
    width: '14.2857%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  month: {
    width: '33.3333%',
    paddingVertical: 18,
    alignItems: 'center',
    borderRadius: 12,
  },
  selected: { backgroundColor: colors.primary },
  today: { padding: 14, alignItems: 'center' },
});
