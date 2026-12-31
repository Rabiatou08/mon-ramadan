import { useFocusEffect } from 'expo-router';
import { ReactNode, useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Anneau, Bouton, Puce } from '@/lib/composants';
import { ajouterJours, cle, debutRamadan, jourDuRamadan } from '@/lib/dates';
import { db } from '@/lib/db';
import { effacerJour, Jour, MOTIFS, noterJour } from '@/lib/jeune';
import { C, S } from '@/lib/theme';

const TOTAL_PAGES = 604;
const NOMS_JOURS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];

function lire() {
  const debut = debutRamadan();
  const dates = Array.from({ length: 30 }, (_, i) => cle(ajouterJours(debut, i)));
  const jours = new Map(db.getAllSync<Jour>('SELECT * FROM jour_jeune').map((j) => [j.date, j]));
  const semaine = Array.from({ length: 7 }, (_, i) => {
    const d = ajouterJours(new Date(), i - 6);
    const prieres = db.getFirstSync<{ n: number }>(
      "SELECT COUNT(*) AS n FROM priere WHERE date = ? AND faite = 1 AND nom != 'Tarawih'", cle(d)
    )!.n;
    return { nom: NOMS_JOURS[d.getDay()], prieres };
  });
  const pages = db.getFirstSync<{ n: number }>('SELECT COALESCE(SUM(pages_lues), 0) AS n FROM lecture_coran')!.n;
  return { dates, jours, semaine, pages };
}

function Section({ titre, resume, ouverte, onPress, children }: {
  titre: string; resume: string; ouverte: boolean; onPress: () => void; children: ReactNode;
}) {
  return (
    <View style={{ borderTopWidth: 1, borderTopColor: '#E0EFE6' }}>
      <Pressable onPress={onPress} style={[S.ligne, { minHeight: 60 }]}>
        <Text style={[S.texte, S.gras, { fontSize: 19 }]}>{titre}</Text>
        <Text style={S.texte}>{resume} {ouverte ? '▲' : '▼'}</Text>
      </Pressable>
      {ouverte && <View style={{ gap: 12, paddingBottom: 16 }}>{children}</View>}
    </View>
  );
}

export default function Suivi() {
  const insets = useSafeAreaInsets();
  const [etat, setEtat] = useState(lire);
  const [ouverte, setOuverte] = useState('jeune');
  const [choisi, setChoisi] = useState(() => (jourDuRamadan() ?? 1) - 1);
  useFocusEffect(useCallback(() => setEtat(lire()), []));

  const { dates, jours, semaine, pages } = etat;
  const lignes = dates.map((d) => jours.get(d));
  const jeunes = lignes.filter((l) => l?.statut === 'jeune').length;
  const restants = lignes.filter((l) => l?.statut === 'non' && !l.rattrape_le).length;
  const ouvrir = (nom: string) => setOuverte(ouverte === nom ? '' : nom);
  const rafraichir = () => setEtat(lire());

  function noter(statut: 'jeune' | 'non', motif: string | null) {
    noterJour(dates[choisi], statut, motif);
    rafraichir();
  }

  function rattraper() {
    const date = dates.find((d) => jours.get(d)?.statut === 'non' && !jours.get(d)?.rattrape_le);
    if (date) db.runSync('UPDATE jour_jeune SET rattrape_le = ? WHERE date = ?', cle(new Date()), date);
    rafraichir();
  }

  // Le total reste entre 0 et 604.
  function ajouterPages(n: number) {
    const date = cle(new Date());
    const delta = Math.min(Math.max(n, -pages), TOTAL_PAGES - pages);
    db.runSync(
      'INSERT INTO lecture_coran (date, pages_lues) VALUES (?, ?) ON CONFLICT(date) DO UPDATE SET pages_lues = pages_lues + ?',
      date, delta, delta
    );
    rafraichir();
  }

  const selection = lignes[choisi];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.blanc }} contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Text style={S.titre}>Suivi</Text>
      <Anneau total={30} fait={jeunes} taille={210}>
        <Text style={{ fontSize: 46, fontWeight: '700', color: C.texte }}>{jeunes}</Text>
        <Text style={S.texte}>jours sur 30</Text>
      </Anneau>

      <View>
        <Section titre="Jeûne" resume={`${restants} à rattraper`} ouverte={ouverte === 'jeune'} onPress={() => ouvrir('jeune')}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {lignes.map((l, i) => (
              <View key={i} style={{ width: '14.28%', padding: 3 }}>
                <Pressable
                  onPress={() => setChoisi(i)}
                  style={{
                    height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
                    backgroundColor: !l ? C.creme : l.statut === 'jeune' ? C.bleu : C.orangeClair,
                    borderWidth: i === choisi ? 3 : 0, borderColor: C.texte,
                  }}>
                  <Text style={{ fontWeight: '600', color: l?.statut === 'jeune' ? C.blanc : C.texte }}>{i + 1}</Text>
                </Pressable>
              </View>
            ))}
          </View>
          <Text style={[S.texte, S.gras]}>
            Jour {choisi + 1}
            {selection?.motif ? ` · ${selection.motif}` : ''}
            {selection?.rattrape_le ? ' · rattrapé' : ''}
          </Text>
          <Bouton titre="J'ai jeûné" onPress={() => noter('jeune', null)} />
          <Text style={S.texte}>Je n&apos;ai pas jeûné :</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {MOTIFS.map((m) => (
              <Puce key={m} titre={m} choisi={selection?.motif === m} onPress={() => noter('non', m)} />
            ))}
          </View>
          {selection && (
            <Pressable onPress={() => { effacerJour(dates[choisi]); rafraichir(); }} style={{ paddingVertical: 8 }}>
              <Text style={{ color: C.gris, textDecorationLine: 'underline' }}>Effacer ce jour</Text>
            </Pressable>
          )}
          {restants > 0 && <Bouton plein={false} titre="J'ai rattrapé un jour" onPress={rattraper} />}
        </Section>

        <Section titre="Coran" resume={`${pages} / ${TOTAL_PAGES}`} ouverte={ouverte === 'coran'} onPress={() => ouvrir('coran')}>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: '#E0EFE6' }}>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: C.orange, width: `${(pages / TOTAL_PAGES) * 100}%` }} />
          </View>
          <Bouton titre="+1 page" onPress={() => ajouterPages(1)} />
          <Bouton plein={false} titre="+5 pages" onPress={() => ajouterPages(5)} />
          <Pressable onPress={() => ajouterPages(-1)} style={{ alignSelf: 'center', paddingVertical: 8 }}>
            <Text style={{ color: C.gris, textDecorationLine: 'underline' }}>Retirer une page</Text>
          </Pressable>
        </Section>

        <Section
          titre="Ma semaine"
          resume={`${semaine.reduce((t, j) => t + j.prieres, 0)} prières sur 35`}
          ouverte={ouverte === 'semaine'}
          onPress={() => ouvrir('semaine')}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: 130 }}>
            {semaine.map((j, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <Text style={{ fontSize: 12, color: C.texte }}>{j.prieres}</Text>
                <View style={{ width: '100%', height: Math.max(3, j.prieres * 17), borderRadius: 6, backgroundColor: C.bleu }} />
                <Text style={{ fontSize: 12, color: C.gris }}>{j.nom}</Text>
              </View>
            ))}
          </View>
        </Section>
      </View>
    </ScrollView>
  );
}
