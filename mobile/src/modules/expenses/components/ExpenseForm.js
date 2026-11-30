import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  Pressable,
  StyleSheet,
} from 'react-native';
import Text from '../../../components/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DatePicker from '../../../components/DatePicker';
import Field from '../../../components/Field';
import Button from '../../../components/Button';
import { colors } from '../../../constants/theme';
import { localDate } from '../../../utils/format';
import { expenseApi } from '../expense.api';
export default function ExpenseForm({
  expense,
  categories,
  onClose,
  onSaved,
  initialDate,
}) {
  const scheduled = !!expense?.paymentKey;
  const [title, setTitle] = useState(expense?.title || '');
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [category, setCategory] = useState(
    expense?.category || categories[0]?.id || 'food',
  );
  const [date, setDate] = useState(expense?.date || initialDate || localDate());
  const [note, setNote] = useState(expense?.note || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showNote, setShowNote] = useState(!!expense?.note);
  const [confirmDelete, setConfirmDelete] = useState(false);
  async function save() {
    if (
      !title.trim() ||
      !/^\d+(\.\d{1,2})?$/.test(amount) ||
      Number(amount) <= 0
    ) {
      setError(
        'Enter a title and a positive amount with up to two decimal places.',
      );
      return;
    }
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date
    ) {
      setError('Enter a valid date using YYYY-MM-DD.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const data = { title, amount: Number(amount), category, date, note };
      if (expense) await expenseApi.update(expense._id, data);
      else await expenseApi.create(data);
      onSaved();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    setError('');
    try {
      await expenseApi.remove(expense._id);
      onSaved();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  const anim = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 260,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    }).start();
  }, [anim]);

  const handleClose = () => {
    if (busy || closing.current) return;
    closing.current = true;
    Animated.timing(anim, {
      toValue: 0,
      duration: 190,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      closing.current = false;
      onClose();
    });
  };

  return (
    <Modal
      visible
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <Animated.View style={[styles.backdrop, { opacity: anim }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        </Animated.View>
        <Animated.View
          style={[
            styles.safeWrap,
            {
              opacity: anim.interpolate({
                inputRange: [0, 0.4, 1],
                outputRange: [0, 1, 1],
              }),
              transform: [
                {
                  translateY: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [340, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <SafeAreaView edges={['bottom']} style={styles.safe}>
            <KeyboardAvoidingView
              style={{ flex: 1 }}
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.content}
              >
                <View style={styles.handle} />
                <View style={styles.header}>
                  <View>
                    <Text style={styles.heading}>
                      {expense ? 'Edit expense' : 'Add an expense'}
                    </Text>
                    <Text style={styles.subtitle}>
                      A little tracking. A lot more clarity.
                    </Text>
                  </View>
                  <Pressable
                    accessibilityLabel="Close form"
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={handleClose}
                    style={{ padding: 10 }}
                >
                  <Ionicons name="close" size={24} color={colors.ink} />
                </Pressable>
              </View>
              {scheduled ? (
                <View style={{ gap: 12 }}>
                  <Text style={{ fontSize: 20, fontWeight: '600' }}>
                    {expense.title}
                  </Text>
                  <Text>
                    ₹{expense.amount} · {expense.date}
                  </Text>
                  <Text style={{ color: colors.muted }}>
                    This is a scheduled payment. To correct it, delete the
                    payment, update its schedule, and mark it paid again.
                  </Text>
                </View>
              ) : (
                <>
                  <Field
                    label="What was it for?"
                    placeholder="e.g. Coffee with friends"
                    value={title}
                    onChangeText={setTitle}
                    maxLength={80}
                  />
                  <Field
                    label="Amount (₹)"
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    value={amount}
                    onChangeText={setAmount}
                  />
                  <Text style={styles.label}>Category</Text>
                  <View style={styles.categories}>
                    {categories.map((item) => (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: category === item.id }}
                        key={item.id}
                        onPress={() => setCategory(item.id)}
                        style={[
                          styles.chip,
                          category === item.id && styles.selected,
                        ]}
                      >
                        <Ionicons
                          name={item.icon}
                          size={18}
                          color={
                            category === item.id ? colors.primary : colors.muted
                          }
                        />
                        <Text style={{ color: colors.ink, fontSize: 12 }}>
                          {item.name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  <DatePicker
                    label="Expense date"
                    value={date}
                    onChange={setDate}
                    disabled={busy}
                  />
                  {showNote ? (
                    <Field
                      label="Note (optional)"
                      placeholder="Anything you want to remember"
                      value={note}
                      onChangeText={setNote}
                      maxLength={500}
                      multiline
                    />
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setShowNote(true)}
                    >
                      <Text style={{ color: colors.primary }}>
                        + Add a note
                      </Text>
                    </Pressable>
                  )}
                </>
              )}
              {!!error && (
                <Text accessibilityRole="alert" style={styles.error}>
                  {error}
                </Text>
              )}
              {!scheduled && (
                <Button
                  title={expense ? 'Save changes' : 'Save expense'}
                  onPress={save}
                  loading={busy}
                />
              )}
              {expense &&
                (confirmDelete ? (
                  <View style={{ gap: 12 }}>
                    <Text style={styles.error}>
                      Delete this expense permanently?
                    </Text>
                    <Button
                      title="Yes, delete expense"
                      onPress={remove}
                      disabled={busy}
                      secondary
                    />
                    <Button
                      title="Keep expense"
                      onPress={() => setConfirmDelete(false)}
                      disabled={busy}
                      secondary
                    />
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => setConfirmDelete(true)}
                    style={{ padding: 14, alignItems: 'center' }}
                  >
                    <Text style={styles.error}>Delete expense</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#11271F66',
  },
  safeWrap: {
    height: '90%',
    maxHeight: 850,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  safe: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CED5C9',
    alignSelf: 'center',
  },
  content: {
    padding: 24,
    gap: 20,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 2,
  },
  heading: { fontSize: 25, fontWeight: '700', color: colors.ink },
  subtitle: { fontSize: 12, color: colors.muted, marginTop: 8 },
  label: { fontSize: 13, fontWeight: '600', color: colors.ink },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    borderRadius: 12,
  },
  selected: { borderColor: colors.primary, backgroundColor: colors.pale },
  error: { color: colors.danger, fontSize: 13 },
});
