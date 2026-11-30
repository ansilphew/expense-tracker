import React from "react";
import { Text as NativeText, StyleSheet } from "react-native";
export default function Text({ style, ...props }) {
  const flat = StyleSheet.flatten(style) || {};
  const weight = flat.fontWeight;
  const family =
    weight === "bold" || Number(weight) >= 700
      ? "InterTight_700Bold"
      : Number(weight) >= 500
        ? "InterTight_600SemiBold"
        : "InterTight_400Regular";
  return (
    <NativeText
      {...props}
      style={[
        { color: "#192F28" },
        style,
        { fontFamily: family, fontWeight: "normal" },
      ]}
    />
  );
}
