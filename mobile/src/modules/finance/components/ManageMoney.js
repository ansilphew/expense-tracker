import React, { useState } from 'react';
import { View, Text } from 'react-native';
import Field from '../../../components/Field';
import Button from '../../../components/Button';
function Editor({ item, type, mutate, onChange, busy, month }) {
  const [open, setOpen] = useState(false),
    [title, setTitle] = useState(item.title),
    [amount, setAmount] = useState(String(item.amount)),
    [day, setDay] = useState(String(item.day || 1)),
    [date, setDate] = useState(item.date || ''),
    [confirm, setConfirm] = useState(false);
  const path = `/finance/${type}/${item._id}`;
  return (
    <View style={{ backgroundColor: 'white', padding: 18, borderRadius: 18, gap: 12 }}>
      <Text style={{ fontWeight: '700' }}>
        {item.title} · ₹{item.amount}
        {item.cancelledFrom ? ' · Cancelled' : ''}
      </Text>
      <Button secondary title={open ? 'Close' : 'Manage'} onPress={() => setOpen(!open)} />
      {open && (
        <>
          <Field label="Name" value={title} onChangeText={setTitle} />
          <Field
            label="Amount"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
          />
          {type === 'schedules' ? (
            <Field label="Due day" value={day} onChangeText={setDay} keyboardType="number-pad" />
          ) : (
            <Field label="Date YYYY-MM-DD" value={date} onChangeText={setDate} />
          )}
          <Button
            title="Save changes"
            disabled={busy}
            onPress={async () => {
              if (
                await mutate(path, { title, amount: Number(amount), day: Number(day), date }, 'PUT')
              ) {
                onChange();
                setOpen(false);
              }
            }}
          />
          {confirm ? (
            <>
              <Text>
                {type === 'schedules'
                  ? `Cancel from ${month}? Recorded payments remain.`
                  : 'Delete this income? Balance will decrease.'}
              </Text>
              <Button
                title="Confirm"
                disabled={busy}
                onPress={async () => {
                  if (
                    await mutate(
                      type === 'schedules' ? path + '/cancel' : path,
                      { month },
                      type === 'schedules' ? 'POST' : 'DELETE',
                    )
                  ) {
                    onChange();
                    setOpen(false);
                    setConfirm(false);
                  }
                }}
              />
              <Button secondary title="Keep" onPress={() => setConfirm(false)} />
            </>
          ) : (
            <Button
              secondary
              title={type === 'schedules' ? 'Cancel schedule' : 'Delete income'}
              onPress={() => setConfirm(true)}
            />
          )}
        </>
      )}
    </View>
  );
}
export default function ManageMoney({ data, ...props }) {
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Manage schedules & income</Text>
      {data.schedules.map((item) => (
        <Editor key={item._id} item={item} type="schedules" {...props} />
      ))}
      {data.credits.map((item) => (
        <Editor key={item._id} item={item} type="credits" {...props} />
      ))}
    </View>
  );
}
