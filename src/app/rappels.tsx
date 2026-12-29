import { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

export default function Rappels() {
  const insets = useSafeAreaInsets();
  const [actifs, setActifs] = useState(lire);
  const [ville, setVille] = useState(lireVille);
  const [message, setMessage] = useState('');

  async function appliquer() {
    setMessage('Programmation en cours...');
    setMessage(await planifierRappels());
  }

  function basculer(type: Type, actif: boolean) {
    changerRappel(type, actif);
    setActifs(lire());
    appliquer();
  }

  function enregistrerVille() {
    ecrireReglage('ville', ville.trim() || 'Abidjan');
    appliquer();
  }

  return (
    <ScrollView style={S.page} contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Text style={S.titre}>Rappels</Text>
      {RAPPELS.map((r) => (
        <View key={r.type} style={[S.carte, S.ligne]}>
          <View>
            <Text style={[S.texte, S.gras]}>{r.titre}</Text>
            <Text style={S.texte}>{r.detail}</Text>
          </View>
          <Switch value={actifs[r.type]} onValueChange={(v) => basculer(r.type, v)} trackColor={{ true: C.bleu }} />
        </View>
      ))}

      <Text style={S.texte}>Ville</Text>
      <TextInput
        value={ville}
        onChangeText={setVille}
        style={{ borderWidth: 1, borderColor: C.gris, borderRadius: 12, padding: 14, fontSize: 16, backgroundColor: C.blanc, color: C.texte }}
      />
      <Pressable style={S.bouton} onPress={enregistrerVille}>
        <Text style={S.boutonTexte}>Enregistrer</Text>
      </Pressable>
      <Text style={S.texte}>{message}</Text>
    </ScrollView>
  );
}
