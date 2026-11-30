import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Text from "../../components/Typography";
import { Ionicons } from "@expo/vector-icons";
import { NAV_ITEMS } from "../navigation";
import { colors } from "../../constants/theme";
export default function MobileNavbar({
  activeTab,
  onSelect,
  width,
  bottom,
  addDisabled,
}) {
  return (
    <View style={[s.dock, { width, bottom }]} accessibilityRole="tablist">
      {NAV_ITEMS.map((tab) => {
        const add = tab.id === "add",
          selected = tab.id === activeTab;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole={add ? "button" : "tab"}
            accessibilityLabel={add ? "Add expense" : tab.label}
            accessibilityState={add ? { disabled: addDisabled } : { selected }}
            disabled={add && addDisabled}
            onPress={() => onSelect(tab.id)}
            style={({ pressed }) => [
              s.tab,
              { opacity: pressed || (add && addDisabled) ? 0.45 : 1 },
            ]}
          >
            <View style={add ? s.add : s.icon}>
              <Ionicons
                name={selected ? tab.activeIcon : tab.icon}
                size={add ? 25 : 21}
                color={add ? "white" : selected ? colors.primary : colors.muted}
              />
            </View>
            {!add && (
              <Text
                style={[
                  s.label,
                  selected && { color: colors.primary, fontWeight: "600" },
                ]}
              >
                {tab.label}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  dock: {
    position: "absolute",
    alignSelf: "center",
    flexDirection: "row",
    backgroundColor: "#FDFDF8",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#E8EBE2",
    paddingVertical: 10,
    shadowColor: "#173E2D",
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    gap: 4,
  },
  icon: { height: 24, justifyContent: "center" },
  add: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontSize: 10, color: colors.muted },
});
