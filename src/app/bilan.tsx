import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ajouterJours, cle } from '@/lib/dates';
import { db } from '@/lib/db';
import { C, S } from '@/lib/theme';

const JOURS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];

function lire() {
  const semaine = Array.from({ length: 7 }, (_, i) => {
    const d = ajouterJours(new Date(), i - 6);
    const prieres = db.getFirstSync<{ n: number }>(
      "SELECT COUNT(*) AS n FROM priere WHERE date = ? AND faite = 1 AND nom != 'Tarawih'", cle(d)
    )!.n;
    const pages = db.getFirstSync<{ pages_lues: number }>(
      'SELECT pages_lues FROM lecture_coran WHERE date = ?', cle(d)
    )?.pages_lues ?? 0;
    return { nom: JOURS[d.getDay()], prieres, pages: Math.max(0, pages) };
  });
  const jeune = db.getFirstSync<{ jeunes: number; restants: number }>(`
    SELECT COALESCE(SUM(statut = 'jeune'), 0) AS jeunes,
           COALESCE(SUM(statut = 'non' AND rattrape_le IS NULL), 0) AS restants
    FROM jour_jeune`)!;
  return { semaine, ...jeune };
}

function Graphique({ titre, donnees, max, couleur }: {
  titre: string; donnees: { nom: string; valeur: number }[]; max: number; couleur: string;
}) {
  return (
    <View style={S.carte}>
      <Text style={[S.texte, S.gras]}>{titre}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 150, gap: 8 }}>
        {donnees.map((d, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
            <Text style={{ color: C.texte, fontSize: 12 }}>{d.valeur}</Text>
            <View style={{ width: '100%', height: Math.max(2, (d.valeur / max) * 100), backgroundColor: couleur, borderRadius: 6 }} />
            <Text style={{ color: C.gris, fontSize: 12 }}>{d.nom}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function Bilan() {
  const insets = useSafeAreaInsets();
  const [etat, setEtat] = useState(lire);
  useFocusEffect(useCallback(() => setEtat(lire()), []));
  const { semaine } = etat;
  const totalPages = semaine.reduce((t, j) => t + j.pages, 0);
  const totalPrieres = semaine.reduce((t, j) => t + j.prieres, 0);

  return (
    <ScrollView style={S.page} contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Pressable onPress={() => router.push('/suivi')}>
        <Text style={[S.texte, { color: C.bleu }]}>← Mon suivi</Text>
      </Pressable>
      <Text style={S.titre}>Mon bilan</Text>
      <Text style={S.texte}>{etat.jeunes} jours jeûnés · {etat.restants} à rattraper</Text>
      <Text style={S.texte}>Sur 7 jours : {totalPrieres} prières sur 35, {totalPages} pages lues</Text>
      <Graphique
        titre="Prières par jour (sur 5)"
        donnees={semaine.map((j) => ({ nom: j.nom, valeur: j.prieres }))}
        max={5}
        couleur={C.bleu}
      />
      <Graphique
        titre="Pages du Coran par jour"
        donnees={semaine.map((j) => ({ nom: j.nom, valeur: j.pages }))}
        max={Math.max(1, ...semaine.map((j) => j.pages))}
        couleur={C.orange}
      />
    </ScrollView>
  );
}
