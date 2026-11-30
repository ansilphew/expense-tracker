import React, { useState } from 'react';
import { View, TextInput, Pressable } from 'react-native';
import Text from '../../../components/Typography';
import { Plus } from 'lucide-react-native';
export default function QuickExpense({ mutate, busy, today, onChange }) {
  const [category, setCategory] = useState('food'),
    [amount, setAmount] = useState(''),
    [name, setName] = useState('');
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Quick expense</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {[
          ['food', 'Food'],
          ['shopping', 'Shopping'],
          ['transport', 'Petrol'],
          ['other', 'Other'],
        ].map(([id, label]) => (
          <Pressable
            key={id}
            onPress={() => setCategory(id)}
            style={{
              padding: 12,
              borderRadius: 20,
              backgroundColor: category === id ? '#E3EDD9' : 'white',
            }}
          >
            <Text>{label}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        accessibilityLabel="Expense name"
        placeholder="Name (optional)"
        value={name}
        onChangeText={setName}
        style={{ padding: 14, backgroundColor: 'white', borderRadius: 14 }}
      />
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: 'white',
          borderRadius: 16,
          padding: 6,
        }}
      >
        <TextInput
          accessibilityLabel="Expense amount"
          placeholder="₹ Enter amount"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
          style={{ flex: 1, padding: 12 }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add expense"
          disabled={busy}
          onPress={async () => {
            if (
              await mutate('/expenses', {
                title: name || category,
                amount: Number(amount),
                category,
                date: today,
                note: '',
              })
            ) {
              setAmount('');
              setName('');
              onChange();
            }
          }}
          style={{ backgroundColor: '#9B72EF', padding: 14, borderRadius: 12 }}
        >
          <Plus color="white" />
        </Pressable>
      </View>
    </View>
  );
}
