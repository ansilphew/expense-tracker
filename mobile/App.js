import AuthGate from "./src/modules/auth/AuthGate";
import React from "react";
import { useFonts } from 'expo-font';
import { InterTight_400Regular } from '@expo-google-fonts/inter-tight/400Regular';
import { InterTight_600SemiBold } from '@expo-google-fonts/inter-tight/600SemiBold';
import { InterTight_700Bold } from '@expo-google-fonts/inter-tight/700Bold';
import { View, ActivityIndicator, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import MobileLayout from "./src/layout/MobileLayout";
export default function App() {
  const [loaded, error] = useFonts({
    InterTight_400Regular,
    InterTight_600SemiBold,
    InterTight_700Bold,
  });
  if (!loaded && !error)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F8F8F2",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color="#174D3C" />
      </View>
    );
  if (error)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Unable to load fonts. Please restart the app.</Text>
      </View>
    );
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthGate>
        <MobileLayout />
      </AuthGate>
    </SafeAreaProvider>
  );
}
