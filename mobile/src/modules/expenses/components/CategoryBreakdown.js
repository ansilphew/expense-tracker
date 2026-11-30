import React from "react";
import { View, StyleSheet } from "react-native";
import Text from "../../../components/Typography";
import { colors } from "../../../constants/theme";
import { money } from "../../../utils/format";
export default function CategoryBreakdown({ summary }) {
  const categories =
    summary?.categories
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total) || [];
  if (!categories.length) return null;
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Where it went</Text>
      <View style={styles.bar}>
        {categories.map((item) => (
          <View
            key={item.id}
            style={{ flex: item.total, backgroundColor: item.color }}
          />
        ))}
      </View>
      <View style={styles.legend}>
        {categories.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <Text style={styles.label}>{item.name}</Text>
            <Text style={styles.value}>{money(item.total)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heading: { color: colors.ink, fontSize: 16, fontWeight: "700" },
  bar: {
    flexDirection: "row",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    gap: 3,
    marginVertical: 18,
  },
  legend: { gap: 12 },
  item: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  label: { color: colors.muted, flex: 1, fontSize: 12 },
  value: { color: colors.ink, fontSize: 12, fontWeight: "600" },
});
