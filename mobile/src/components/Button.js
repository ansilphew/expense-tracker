import React from "react";
import { Pressable, ActivityIndicator, StyleSheet } from "react-native";
import Text from "./Typography";
import { colors } from "../constants/theme";
export default function Button({
  title,
  onPress,
  loading,
  disabled,
  secondary = false,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        (disabled || loading || pressed) && { opacity: 0.6 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.surface} />
      ) : (
        <Text style={[styles.text, secondary && { color: colors.primary }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
  },
  secondary: { backgroundColor: colors.pale },
  text: { color: "#FFF", fontSize: 15, fontWeight: "700" },
});
