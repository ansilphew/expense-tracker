import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import Text from "../../../components/Typography";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../../constants/theme";
import { money } from "../../../utils/format";
export default function ExpenseItem({ expense, category, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${expense.title}, ${money(expense.amount)}`}
      onPress={onPress}
      style={styles.row}
    >
      <View
        style={[
          styles.icon,
          { backgroundColor: `${category?.color || "#8C96AA"}18` },
        ]}
      >
        <Ionicons
          name={category?.icon || "receipt-outline"}
          size={22}
          color={category?.color || colors.muted}
        />
      </View>
      <View style={styles.info}>
        <Text numberOfLines={1} style={styles.title}>
          {expense.title}
        </Text>
        <Text style={styles.subtitle}>
          {category?.name} ·{" "}
          {new Date(`${expense.date}T12:00:00`).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}
        </Text>
      </View>
      <Text style={styles.amount}>−{money(expense.amount)}</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 5 },
  title: { fontSize: 14, fontWeight: "600", color: colors.ink },
  subtitle: { fontSize: 11, color: colors.muted },
  amount: { fontSize: 14, fontWeight: "700", color: colors.ink },
});
