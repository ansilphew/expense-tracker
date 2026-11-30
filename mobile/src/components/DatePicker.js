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
  plain = false,
  iconOnly = false,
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
  const minimal = compact || plain;
  return (
    <View style={{ gap: 8 }}>
      {!!label && <Text style={s.label}>{label}</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          label || (monthOnly ? `Choose month (${monthLabel(value)})` : 'Choose month')
        }
        disabled={disabled}
        hitSlop={minimal ? 10 : undefined}
        onPress={() => {
          setVisible((value || localDate()).slice(0, 7));
          setOpen(true);
        }}
        style={
          iconOnly
            ? s.iconButton
            : [s.field, compact && !plain && s.compact, plain && s.plain]
        }
      >
        {iconOnly ? (
          <CalendarDays size={20} color={colors.primary} />
        ) : (
          <>
            {!minimal && <CalendarDays size={19} color={colors.primary} />}
            <Text
              style={
                plain
                  ? [s.plainText, compact && s.plainCompactText]
                  : compact
                    ? s.compactText
                    : { flex: 1 }
              }
            >
              {monthOnly
                ? monthLabel(value)
                : new Date((value || localDate()) + 'T12:00:00').toLocaleDateString(
                    'en-IN',
                    { day: 'numeric', month: 'short', year: 'numeric' },
                  )}
            </Text>
            {!minimal && <ChevronRight size={17} color={colors.muted} />}
          </>
        )}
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
    alignSelf: 'flex-end',
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: 4,
    minHeight: 0,
    borderRadius: 0,
    gap: 0,
  },
  compactText: { color: '#C4DBAE', fontSize: 13, fontWeight: '600' },
  plain: {
    alignSelf: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingHorizontal: 6,
    paddingVertical: 4,
    minHeight: 0,
    borderRadius: 0,
    gap: 0,
  },
  plainText: { color: colors.ink, fontSize: 16, fontWeight: '600' },
  plainCompactText: { color: colors.ink, fontSize: 13, fontWeight: '600' },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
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
