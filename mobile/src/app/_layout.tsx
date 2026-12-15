import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LangProvider } from '@/lib/i18n';
import { setupNotifications } from '@/lib/notify';
import { useTheme } from '@/lib/theme';

setupNotifications();

export default function RootLayout() {
  const C = useTheme();
  useEffect(() => {
    if (Platform.OS === 'web') return;
    // Tapping an alert opens the companion screen.
    const sub = Notifications.addNotificationResponseReceivedListener(() => router.push('/trip'));
    return () => sub.remove();
  }, []);
  return (
    <SafeAreaProvider>
      <LangProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }} />
      </LangProvider>
    </SafeAreaProvider>
  );
}
