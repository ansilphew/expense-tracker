import React, { useState } from 'react';
import {
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Field from '../../../components/Field';
import Button from '../../../components/Button';
import { colors } from '../../../constants/theme';
import { localDate } from '../../../utils/format';
import { expenseApi } from '../expense.api';
export default function ExpenseForm({ expense, categories, onClose, onSaved }) {
  const [title, setTitle] = useState(expense?.title || '');
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [category, setCategory] = useState(expense?.category || categories[0]?.id || 'food');
  const [date, setDate] = useState(expense?.date || localDate());
  const [note, setNote] = useState(expense?.note || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  async function save() {
    if (!title.trim() || !/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
      setError('Enter a title and a positive amount with up to two decimal places.');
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
  return (
    <Modal visible animationType="slide" onRequestClose={() => !busy && onClose()}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            <View style={styles.header}>
              <View>
                <Text style={styles.heading}>{expense ? 'Edit expense' : 'Add an expense'}</Text>
                <Text style={styles.subtitle}>A little tracking. A lot more clarity.</Text>
              </View>
              <Pressable
                accessibilityLabel="Close form"
                accessibilityRole="button"
                disabled={busy}
                onPress={onClose}
                style={{ padding: 10 }}
              >
                <Ionicons name="close" size={24} color={colors.ink} />
              </Pressable>
            </View>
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
                  style={[styles.chip, category === item.id && styles.selected]}
                >
                  <Ionicons
                    name={item.icon}
                    size={18}
                    color={category === item.id ? colors.primary : colors.muted}
                  />
                  <Text style={{ color: colors.ink, fontSize: 12 }}>{item.name}</Text>
                </Pressable>
              ))}
            </View>
            <Field
              label="Date (YYYY-MM-DD)"
              placeholder="YYYY-MM-DD"
              value={date}
              onChangeText={setDate}
              maxLength={10}
            />
            <Field
              label="Note (optional)"
              placeholder="Anything you want to remember"
              value={note}
              onChangeText={setNote}
              maxLength={500}
              multiline
            />
            {!!error && (
              <Text accessibilityRole="alert" style={styles.error}>
                {error}
              </Text>
            )}
            <Button
              title={expense ? 'Save changes' : 'Save expense'}
              onPress={save}
              loading={busy}
            />
            {expense &&
              (confirmDelete ? (
                <View style={{ gap: 12 }}>
                  <Text style={styles.error}>Delete this expense permanently?</Text>
                  <Button title="Yes, delete expense" onPress={remove} disabled={busy} secondary />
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
    </Modal>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  content: { padding: 24, gap: 20, width: '100%', maxWidth: 600, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 16,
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
