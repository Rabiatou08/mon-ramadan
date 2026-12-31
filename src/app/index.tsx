import { Redirect, router, useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Puce } from '@/lib/composants';
import { aLHeure, ajouterJours, cle, debutRamadan, jourDuRamadan } from '@/lib/dates';
import { db, lireReglage } from '@/lib/db';
import { DUAS } from '@/lib/duas';
import { effacerJour, Jour, lireJour, MOTIFS, noterJour } from '@/lib/jeune';
import { chargerHoraires, Horaires, lireVille } from '@/lib/prieres';
import { C, S } from '@/lib/theme';

const PRIERES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

const lireFaites = (date: string) =>
  db.getAllSync<{ nom: string }>('SELECT nom FROM priere WHERE date = ? AND faite = 1', date).map((r) => r.nom);

function duree(ms: number) {
  const min = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(min / 60);
  return h > 0 ? `${h} h ${String(min % 60).padStart(2, '0')}` : `${min} min`;
}

export default function Aujourdhui() {
  const insets = useSafeAreaInsets();
  const [maintenant, setMaintenant] = useState(new Date());
  const [ville, setVille] = useState(lireVille);
  const [horaires, setHoraires] = useState<Horaires | null>(null);
  const [demain, setDemain] = useState<Horaires | null>(null);
  const [jeune, setJeune] = useState<Jour | null>(() => lireJour(cle(new Date())));
  const [faites, setFaites] = useState(() => lireFaites(cle(new Date())));
  const [choixMotif, setChoixMotif] = useState(false);
  const [annulation, setAnnulation] = useState<{ message: string; avant: Jour | null } | null>(null);
  const [dua, setDua] = useState(0);
  const aujourdhui = maintenant.toDateString();
  const date = cle(maintenant);

  useEffect(() => {
    const id = setInterval(() => setMaintenant(new Date()), 10000);
    return () => clearInterval(id);
  }, []);

  // L'invocation change toutes les 7 secondes.
  useEffect(() => {
    const id = setTimeout(() => setDua((d) => (d + 1) % DUAS.length), 7000);
    return () => clearTimeout(id);
  }, [dua]);

  useEffect(() => {
    if (!annulation) return;
    const id = setTimeout(() => setAnnulation(null), 6000);
    return () => clearTimeout(id);
  }, [annulation]);

  useFocusEffect(
    useCallback(() => {
      const d = new Date(aujourdhui);
      setMaintenant(new Date());
      setVille(lireVille());
      setJeune(lireJour(cle(d)));
      setFaites(lireFaites(cle(d)));
      setChoixMotif(false);
      setAnnulation(null);
      chargerHoraires(d).then(setHoraires);
      chargerHoraires(ajouterJours(d, 1)).then(setDemain);
    }, [aujourdhui])
  );

  // Heure du téléphone en blanc sur l'en-tête vert, en noir ailleurs.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      return () => setStatusBarStyle('dark');
    }, [])
  );

  if (!lireReglage('ville', '')) return <Redirect href="/bienvenue" />;

  function noter(statut: 'jeune' | 'non', motif: string | null) {
    const avant = jeune;
    noterJour(date, statut, motif);
    setJeune(lireJour(date));
    setChoixMotif(false);
    setAnnulation({ message: statut === 'jeune' ? 'Jeûne noté' : 'Jour à rattraper ajouté', avant });
  }

  function annuler() {
    const avant = annulation?.avant;
    if (avant) noterJour(date, avant.statut, avant.motif);
    else effacerJour(date);
    setJeune(lireJour(date));
    setAnnulation(null);
  }

  const jour = jourDuRamadan(maintenant);
  const restant = Math.ceil((debutRamadan().getTime() - maintenant.getTime()) / 86400000);
  const noms = jour ? [...PRIERES, 'Tarawih'] : [...PRIERES];

  function cocher(nom: string) {
    db.runSync('INSERT OR REPLACE INTO priere (date, nom, faite) VALUES (?, ?, ?)', date, nom, faites.includes(nom) ? 0 : 1);
    setFaites(lireFaites(date));
  }

  // Avant le Fajr on compte vers la fin du sahur, puis vers le Maghrib, puis vers le Fajr de demain.
  let titre = 'Iftar dans';
  let cible: Date | null = null;
  let heure = '';
  if (horaires) {
    if (maintenant < aLHeure(maintenant, horaires.Fajr)) {
      titre = 'Fin du sahur dans';
      cible = aLHeure(maintenant, horaires.Fajr);
      heure = `Fajr à ${horaires.Fajr}`;
    } else if (maintenant < aLHeure(maintenant, horaires.Maghrib)) {
      cible = aLHeure(maintenant, horaires.Maghrib);
      heure = `Maghrib à ${horaires.Maghrib}`;
    } else if (demain) {
      titre = 'Fin du sahur dans';
      cible = aLHeure(ajouterJours(maintenant, 1), demain.Fajr);
      heure = `Fajr à ${demain.Fajr}`;
    }
  }
  const prochaine = horaires
    ? PRIERES.find((n) => aLHeure(maintenant, horaires[n]) > maintenant)
    : undefined;
  const d = DUAS[dua];

  return (
    <View style={{ flex: 1, backgroundColor: C.blanc }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 90 }}>
        <View
          style={{
            backgroundColor: C.bleu, paddingTop: insets.top + 4, paddingHorizontal: 24, paddingBottom: 12,
            borderBottomLeftRadius: 36, borderBottomRightRadius: 36, alignItems: 'center', gap: 4,
          }}>
          <View style={[S.ligne, { alignSelf: 'stretch' }]}>
            <Text style={{ color: C.blanc, fontSize: 15 }}>
              {ville}
              {jour ? ` · Jour ${jour}` : restant > 0 ? ` · Ramadan J-${restant}` : ''}
            </Text>
            <Pressable onPress={() => router.push('/reglages')} accessibilityLabel="Réglages et rappels" hitSlop={10}>
              <SymbolView name="gearshape" tintColor={C.blanc} size={24} />
            </Pressable>
          </View>
          <Text style={{ color: C.blanc, fontSize: 16 }}>{titre}</Text>
          <Text style={{ color: C.orangeClair, fontSize: 40, fontWeight: '700' }}>
            {cible ? duree(cible.getTime() - maintenant.getTime()) : '--'}
          </Text>
          <Text style={{ color: C.blanc, fontSize: 15 }}>
            {heure || 'Horaires indisponibles. Vérifie la ville et la connexion.'}
          </Text>
        </View>

        <View style={{ paddingHorizontal: 24, paddingTop: 12, gap: 10 }}>
          <View style={{ gap: 2 }}>
            <Pressable
              disabled={!!jeune}
              onPress={() => noter('jeune', null)}
              style={{
                minHeight: 50, borderRadius: 25, borderWidth: 2, borderColor: C.bleu, alignItems: 'center', justifyContent: 'center',
                backgroundColor: !jeune ? C.blanc : jeune.statut === 'jeune' ? C.bleu : C.orangeClair,
              }}>
              <Text style={{ fontSize: 19, fontWeight: '700', color: !jeune ? C.bleu : jeune.statut === 'jeune' ? C.blanc : C.texte }}>
                {!jeune ? "J'ai jeûné aujourd'hui" : jeune.statut === 'jeune' ? '✓ Jeûne noté' : `Pas de jeûne : ${jeune.motif?.toLowerCase()}`}
              </Text>
            </Pressable>
            {choixMotif ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                {MOTIFS.map((m) => (
                  <Puce key={m} titre={m} onPress={() => noter('non', m)} />
                ))}
              </View>
            ) : (
              <Pressable onPress={() => setChoixMotif(true)} style={{ alignSelf: 'center', paddingVertical: 6 }}>
                <Text style={{ color: C.gris, textDecorationLine: 'underline' }}>
                  {jeune ? 'Modifier' : "Je n'ai pas jeûné"}
                </Text>
              </Pressable>
            )}
            {choixMotif && jeune?.statut === 'non' && (
              <Pressable onPress={() => noter('jeune', null)} style={{ alignSelf: 'center', paddingVertical: 6 }}>
                <Text style={{ color: C.bleu, fontWeight: '700' }}>En fait, j&apos;ai jeûné</Text>
              </Pressable>
            )}
            {!jour && restant > 0 && (
              <Text style={{ color: C.gris, fontSize: 13, textAlign: 'center' }}>
                Avant le Ramadan, ce jour ne compte pas dans les 30.
              </Text>
            )}
          </View>

          <Pressable
            onPress={() => setDua((dua + 1) % DUAS.length)}
            accessibilityHint="Affiche l'invocation suivante"
            style={{ backgroundColor: C.creme, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 12, minHeight: 112, justifyContent: 'center', gap: 4 }}>
            <Text style={{ color: C.texte, fontSize: 18, textAlign: 'center', writingDirection: 'rtl' }}>{d.ar}</Text>
            <Text style={{ color: C.texte, fontSize: 14, textAlign: 'center' }}>{d.fr}</Text>
            <Text style={{ color: C.gris, fontSize: 12, textAlign: 'center' }}>{d.source}</Text>
          </Pressable>

          <View>
            <View style={[S.ligne, { minHeight: 32 }]}>
              <Text style={[S.texte, S.gras, { fontSize: 19 }]}>Mes prières</Text>
              <Text style={S.texte}>{noms.filter((n) => faites.includes(n)).length} sur {noms.length}</Text>
            </View>
            {noms.map((nom) => {
              const faite = faites.includes(nom);
              const suivante = nom === prochaine;
              return (
                <Pressable
                  key={nom}
                  onPress={() => cocher(nom)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: faite }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 44, borderBottomWidth: 1, borderBottomColor: '#E0EFE6' }}>
                  <View
                    style={{
                      width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: C.bleu,
                      backgroundColor: faite ? C.bleu : C.blanc, alignItems: 'center', justifyContent: 'center',
                    }}>
                    <Text style={{ color: C.blanc, fontWeight: '700' }}>{faite ? '✓' : ''}</Text>
                  </View>
                  <Text style={[S.texte, { flex: 1 }, suivante && S.gras]}>{nom}</Text>
                  <Text style={[S.texte, suivante && S.gras]}>
                    {horaires && nom !== 'Tarawih' ? horaires[nom as keyof Horaires] : ''}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {annulation && (
        <View
          style={{
            position: 'absolute', left: 16, right: 16, bottom: 12, backgroundColor: C.texte, borderRadius: 28,
            paddingLeft: 20, paddingRight: 8, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          }}>
          <Text style={{ color: C.blanc }}>{annulation.message}</Text>
          <Pressable onPress={annuler} style={{ padding: 14 }}>
            <Text style={{ color: C.orangeClair, fontWeight: '700' }}>Annuler</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
