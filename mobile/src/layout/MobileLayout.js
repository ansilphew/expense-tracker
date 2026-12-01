import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MobileNavbar from './components/MobileNavbar';
import useReducedMotion from './hooks/useReducedMotion';
import { NAV_ITEMS, TRANSITION_DURATION, dockHeight } from './navigation';
import FinanceScreen from '../modules/finance/FinanceScreen';
import CalendarScreen from '../modules/calendar/CalendarScreen';
import ExpenseScreen from '../modules/expenses/screens/ExpenseScreen';
import ExpenseForm from '../modules/expenses/components/ExpenseForm';
import SettingsScreen from '../modules/settings/screens/SettingsScreen';
import { useExpenses } from '../modules/expenses/hooks/useExpenses';
import { localDate } from '../utils/format';
import { colors } from '../constants/theme';

export default function MobileLayout() {
  const [revision, setRevision] = useState(0);
  const [activeTab, setActiveTab] = useState('home');
  const [month, setMonth] = useState(localDate().slice(0, 7));
  const [form, setForm] = useState(null);
  const data = useExpenses(month);
  const reduceMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(1)).current;
  const lastTab = useRef(activeTab);
  const direction = useRef(1);
  const insets = useSafeAreaInsets();
  const width = Math.min(useWindowDimensions().width - 24, 500);
  const bottom =
    (Platform.OS === 'ios' ? Math.min(insets.bottom, 8) : insets.bottom) + 3;
  const bottomPadding = bottom + dockHeight(width) + width * 0.064 + 24;

  useLayoutEffect(() => {
    if (reduceMotion || lastTab.current === activeTab) {
      lastTab.current = activeTab;
      progress.setValue(1);
      return;
    }
    lastTab.current = activeTab;
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: TRANSITION_DURATION,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [activeTab, reduceMotion, progress]);

  function selectTab(tab) {
    if (tab === 'add') {
      if (data.categories.length) setForm({});
      return;
    }
    direction.current =
      NAV_ITEMS.findIndex((item) => item.id === tab) >=
      NAV_ITEMS.findIndex((item) => item.id === activeTab)
        ? 1
        : -1;
    setActiveTab(tab);
  }

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.screen,
          {
            opacity: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 1],
            }),
            transform: [
              {
                translateX: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10 * direction.current, 0],
                }),
              },
            ],
          },
        ]}
      >
        {activeTab === 'settings' ? (
          <SettingsScreen
            bottomPadding={bottomPadding}
            reduceMotion={reduceMotion}
          />
        ) : activeTab === 'calendar' ? (
          <CalendarScreen
            revision={revision}
            bottomPadding={bottomPadding}
            onEdit={setForm}
            addDisabled={!data.categories.length}
            onAddExpense={(date) => setForm({ date })}
          />
        ) : ['home', 'report', 'goals'].includes(activeTab) ? (
          <FinanceScreen
            key={activeTab}
            onAddExpense={() => selectTab('add')}
            addDisabled={!data.categories.length}
            mode={activeTab}
            month={month}
            onMonthChange={setMonth}
            bottomPadding={bottomPadding}
            revision={revision}
            onChange={() => {
              setRevision((v) => v + 1);
              data.reload();
            }}
          />
        ) : (
          <ExpenseScreen
            key={activeTab}
            revision={revision}
            onBack={() => selectTab('home')}
            onAddExpense={() => selectTab('add')}
            addDisabled={!data.categories.length}
            mode={activeTab}
            month={month}
            onMonthChange={setMonth}
            data={data}
            onEdit={setForm}
            bottomPadding={bottomPadding}
          />
        )}
      </Animated.View>
      <MobileNavbar
        activeTab={activeTab}
        onSelect={selectTab}
        width={width}
        bottom={bottom}
        reduceMotion={reduceMotion}
        addDisabled={!data.categories.length}
      />
      {form && (
        <ExpenseForm
          expense={form._id ? form : null}
          initialDate={form.date}
          categories={data.categories}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            data.reload();
            setRevision((v) => v + 1);
          }}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1 },
});
