import AuthGate from './src/modules/auth/AuthGate';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MobileLayout from './src/layout/MobileLayout';
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthGate>
        <MobileLayout />
      </AuthGate>
    </SafeAreaProvider>
  );
}
