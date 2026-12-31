import { Tabs } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { preparerMoisSuivant } from '@/lib/prieres';
import { renouvelerRappels } from '@/lib/rappels';
import { C } from '@/lib/theme';

function icone(nom: 'house.fill' | 'chart.bar.fill' | 'circle.dotted' | 'fork.knife') {
  return ({ color }: { color: unknown }) => <SymbolView name={nom} tintColor={color as string} size={24} />;
}

export default function Layout() {
  useEffect(() => {
    renouvelerRappels().catch(() => {});
    preparerMoisSuivant().catch(() => {});
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: C.bleu,
          tabBarInactiveTintColor: C.gris,
          tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
          tabBarStyle: { backgroundColor: C.blanc },
        }}>
        <Tabs.Screen name="index" options={{ title: "Aujourd'hui", tabBarIcon: icone('house.fill') }} />
        <Tabs.Screen name="suivi" options={{ title: 'Suivi', tabBarIcon: icone('chart.bar.fill') }} />
        <Tabs.Screen name="zikr" options={{ title: 'Zikr', tabBarIcon: icone('circle.dotted') }} />
        <Tabs.Screen name="menu" options={{ title: 'Menu', tabBarIcon: icone('fork.knife') }} />
        <Tabs.Screen name="reglages" options={{ href: null }} />
        <Tabs.Screen name="bienvenue" options={{ href: null, tabBarStyle: { display: 'none' } }} />
      </Tabs>
    </>
  );
}
