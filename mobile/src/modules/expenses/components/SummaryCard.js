import React from "react";
import { View, StyleSheet } from "react-native";
import Text from "../../../components/Typography";
import { Ionicons } from "@expo/vector-icons";
import { money } from "../../../utils/format";
import { colors } from "../../../constants/theme";
export default function SummaryCard({ summary }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.caption}>TOTAL SPENT THIS MONTH</Text>
        <Ionicons name="wallet-outline" size={24} color="#C9E3D4" />
      </View>
      <Text style={styles.amount}>{money(summary?.total)}</Text>
      <View style={styles.footer}>
        <View style={styles.dot} />
        <Text style={styles.detail}>
          {summary?.count || 0} expenses recorded
        </Text>
        <Text style={styles.currency}>INR</Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { backgroundColor: colors.primary, borderRadius: 24, padding: 24 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  caption: {
    color: "#C9E3D4",
    fontWeight: "600",
    fontSize: 11,
    letterSpacing: 1.3,
  },
  amount: {
    color: "#FFF",
    fontSize: 38,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 28,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
    borderColor: "#ffffff25",
    paddingTop: 16,
  },
  dot: { backgroundColor: "#AFDABB", width: 6, height: 6, borderRadius: 3 },
  detail: { color: "#DFEEE6", flex: 1, fontSize: 12 },
  currency: { color: "#DFEEE6", fontSize: 11, letterSpacing: 1 },
});
