import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Puce } from '@/lib/composants';
import { changerDecalage, debutRamadan, lireDecalage } from '@/lib/dates';
import { ecrireReglage } from '@/lib/db';
import { lireVille } from '@/lib/prieres';
import { changerRappel, estActif, planifierRappels, Type } from '@/lib/rappels';
import { C, S } from '@/lib/theme';

const RAPPELS: { type: Type; titre: string; detail: string }[] = [
  { type: 'sahur', titre: 'Sahur', detail: '45 min avant le Fajr' },
  { type: 'iftar', titre: 'Iftar', detail: "À l'heure du Maghrib" },
  { type: 'coran', titre: 'Lecture du Coran', detail: 'Chaque jour à 14:00' },
];

const lire = () => ({ sahur: estActif('sahur'), iftar: estActif('iftar'), coran: estActif('coran') });

export default function Reglages() {
  const insets = useSafeAreaInsets();
  const [actifs, setActifs] = useState(lire);
  const [ville, setVille] = useState(lireVille);
  const [decalage, setDecalage] = useState(lireDecalage);
  const [message, setMessage] = useState('');
  useFocusEffect(useCallback(() => { setVille(lireVille()); setMessage(''); }, []));

  async function appliquer() {
    setMessage('Mise à jour...');
    setMessage(await planifierRappels());
  }

  function basculer(type: Type, actif: boolean) {
    changerRappel(type, actif);
    setActifs(lire());
    appliquer();
  }

  function enregistrerVille() {
    const nom = ville.trim();
    if (!nom || nom === lireVille()) return;
    ecrireReglage('ville', nom);
    appliquer();
  }

  function decaler(n: number) {
    changerDecalage(decalage + n);
    setDecalage(lireDecalage());
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.blanc }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[S.contenu, { paddingTop: insets.top + 12 }]}>
      <Pressable onPress={() => { enregistrerVille(); router.navigate('/'); }} style={{ paddingVertical: 8 }}>
        <Text style={[S.texte, { color: C.bleu }]}>← Retour</Text>
      </Pressable>
      <Text style={S.titre}>Réglages</Text>
      <Text style={{ color: C.gris }}>Tout s&apos;enregistre tout seul.</Text>

      <View>
        {RAPPELS.map((r) => (
          <View key={r.type} style={[S.ligne, { minHeight: 68, borderBottomWidth: 1, borderBottomColor: '#E0EFE6' }]}>
            <View>
              <Text style={[S.texte, S.gras]}>{r.titre}</Text>
              <Text style={{ color: C.texte }}>{r.detail}</Text>
            </View>
            <Switch value={actifs[r.type]} onValueChange={(v) => basculer(r.type, v)} trackColor={{ true: C.bleu }} />
          </View>
        ))}
      </View>
      {!!message && <Text style={S.texte}>{message}</Text>}

      <Text style={[S.texte, S.gras]}>Ville</Text>
      <TextInput
        value={ville}
        onChangeText={setVille}
        onEndEditing={enregistrerVille}
        style={{ height: 52, borderWidth: 1, borderColor: C.gris, borderRadius: 26, paddingHorizontal: 20, fontSize: 16, color: C.texte }}
      />

      <Text style={[S.texte, S.gras]}>1er jour du Ramadan</Text>
      <Text style={S.texte}>
        {debutRamadan().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Puce titre="Un jour plus tôt" onPress={() => decaler(-1)} />
        <Puce titre="Un jour plus tard" onPress={() => decaler(1)} />
      </View>
      <Text style={{ color: C.gris }}>À ajuster selon l&apos;annonce de la lune.</Text>
    </ScrollView>
  );
}
