import React from "react";
import { View, TextInput, StyleSheet } from "react-native";
import Text from "./Typography";
import { colors } from "../constants/theme";
export default function Field({ label, ...props }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={styles.input}
        {...props}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { color: colors.ink, fontSize: 13, fontWeight: "600" },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    color: colors.ink,
    fontSize: 16,
    fontFamily: "InterTight_400Regular",
  },
});
