import { Tabs } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { C } from '@/lib/theme';

export default function Layout() {
  return (
    <>
      <StatusBar style="auto" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: C.bleu,
          tabBarInactiveTintColor: C.gris,
          tabBarIconStyle: { display: 'none' },
          tabBarLabelStyle: { fontSize: 14, fontWeight: '600' },
          tabBarStyle: { backgroundColor: C.blanc },
        }}>
        <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
        <Tabs.Screen name="suivi" options={{ title: 'Suivi' }} />
        <Tabs.Screen name="zikr" options={{ title: 'Zikr' }} />
        <Tabs.Screen name="menu" options={{ title: 'Menu' }} />
        <Tabs.Screen name="rappels" options={{ title: 'Rappels' }} />
        <Tabs.Screen name="jeune" options={{ href: null }} />
        <Tabs.Screen name="bilan" options={{ href: null }} />
      </Tabs>
    </>
  );
}
