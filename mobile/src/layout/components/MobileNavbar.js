import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, Mask, Path, Rect } from 'react-native-svg';
import { NAV_ITEMS, TRANSITION_DURATION, dockHeight } from '../navigation';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function MobileNavbar({
  activeTab,
  onSelect,
  width,
  bottom,
  reduceMotion,
  addDisabled,
}) {
  const height = dockHeight(width);
  const bubble = width * 0.128;
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((tab) => tab.id === activeTab),
  );
  const target = (width / NAV_ITEMS.length) * (activeIndex + 0.5);
  const center = useRef(new Animated.Value(target)).current;

  useEffect(() => {
    if (reduceMotion) {
      center.setValue(target);
      return;
    }
    const animation = Animated.timing(center, {
      toValue: target,
      duration: TRANSITION_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [center, target, reduceMotion]);

  return (
    <View style={[styles.dock, { width, height, bottom }]} accessibilityRole="tablist">
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={width} height={height} viewBox="0 0 500 90">
          <Defs>
            <Mask
              id="expense-dock-notch"
              x="0"
              y="0"
              width="500"
              height="90"
              maskUnits="userSpaceOnUse"
            >
              <Rect width="500" height="90" fill="white" />
              <AnimatedPath
                fill="black"
                d={center.interpolate({
                  inputRange: [0, width],
                  outputRange: [0, 500].map(
                    (x) =>
                      `M ${x - 60} -1 v 1 c 21 0 22 11 30 23 c 13 21 47 21 60 0 c 8 -12 9 -23 30 -23 v -1 Z`,
                  ),
                })}
              />
            </Mask>
          </Defs>
          <Rect width="500" height="90" rx="26" fill="#FFFFFF" mask="url(#expense-dock-notch)" />
        </Svg>
      </View>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.bubble,
          {
            width: bubble,
            height: bubble,
            borderRadius: bubble / 2,
            left: -bubble / 2,
            top: -bubble / 2,
            transform: [{ translateX: center }],
          },
        ]}
      >
        <Ionicons name={NAV_ITEMS[activeIndex].activeIcon} size={width * 0.053} color="white" />
      </Animated.View>
      {NAV_ITEMS.map((tab) => {
        const selected = tab.id === activeTab;
        const isAdd = tab.id === 'add';
        return (
          <Pressable
            key={tab.id}
            accessibilityRole={isAdd ? 'button' : 'tab'}
            accessibilityLabel={isAdd ? 'Add expense' : tab.label}
            accessibilityState={isAdd ? { disabled: addDisabled } : { selected }}
            disabled={isAdd && addDisabled}
            onPress={() => onSelect(tab.id)}
            style={({ pressed }) => [
              styles.tab,
              { opacity: pressed || (isAdd && addDisabled) ? 0.45 : 1 },
            ]}
          >
            <View style={[styles.icon, { top: width * 0.035 }, isAdd && !selected && styles.add]}>
              {!selected && (
                <Ionicons
                  name={tab.icon}
                  size={isAdd ? 25 : width * 0.045}
                  color={isAdd ? '#FFFFFF' : '#96939D'}
                />
              )}
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { marginTop: width * 0.112, fontSize: Math.max(10, width * 0.0265) },
                selected && styles.selected,
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  dock: { position: 'absolute', alignSelf: 'center', flexDirection: 'row' },
  bubble: {
    position: 'absolute',
    backgroundColor: '#A981FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9763ED',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 9,
    elevation: 5,
  },
  tab: { flex: 1, alignItems: 'center', minHeight: 48 },
  icon: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  add: { backgroundColor: '#AC83FC', borderRadius: 18, width: 32, height: 32, marginTop: -7 },
  label: { color: '#96939D', fontWeight: '500' },
  selected: { color: '#19171E', fontWeight: '700' },
});
