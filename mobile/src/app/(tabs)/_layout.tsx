import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/tab-bar';
import { useT } from '@/i18n';

export default function TabsLayout() {
  const { t } = useT();
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="home" options={{ title: t.tabs.home }} />
      <Tabs.Screen name="question" options={{ title: t.tabs.question }} />
      <Tabs.Screen name="us" options={{ title: t.tabs.us }} />
      <Tabs.Screen name="gifts" options={{ title: t.tabs.gifts }} />
    </Tabs>
  );
}
