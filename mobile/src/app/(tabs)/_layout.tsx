import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';

import { useT } from '@/i18n';
import { fonts, useColors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export default function TabsLayout() {
  const { t } = useT();
  const c = useColors();
  const icon = (name: IconName) =>
    function TabIcon({ color, size }: { color: unknown; size: number }) {
      return <Ionicons name={name} color={color as string} size={size} />;
    };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.border },
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 11 },
      }}>
      <Tabs.Screen name="home" options={{ title: t.tabs.home, tabBarIcon: icon('home') }} />
      <Tabs.Screen name="question" options={{ title: t.tabs.question, tabBarIcon: icon('chatbubbles') }} />
      <Tabs.Screen name="us" options={{ title: t.tabs.us, tabBarIcon: icon('heart') }} />
      <Tabs.Screen name="gifts" options={{ title: t.tabs.gifts, tabBarIcon: icon('gift') }} />
      <Tabs.Screen name="settings" options={{ title: t.tabs.settings, tabBarIcon: icon('settings') }} />
    </Tabs>
  );
}
