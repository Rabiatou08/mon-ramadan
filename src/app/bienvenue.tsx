import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton, Puce } from '@/lib/composants';
import { ecrireReglage } from '@/lib/db';
import { C, S } from '@/lib/theme';

const VILLES = ['Abidjan', 'Bouaké', 'Yamoussoukro', 'Korhogo'];

export default function Bienvenue() {
  const insets = useSafeAreaInsets();
  const [ville, setVille] = useState('Abidjan');
  const [autre, setAutre] = useState('');

  function commencer() {
    ecrireReglage('ville', autre.trim() || ville);
    router.replace('/');
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.blanc }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[S.contenu, { paddingTop: insets.top + 40 }]}>
      <Text style={[S.titre, { fontSize: 30 }]}>Tu es dans quelle ville ?</Text>
      <Text style={S.texte}>Elle sert à calculer les heures de prière.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {VILLES.map((v) => (
          <Puce key={v} titre={v} choisi={!autre.trim() && v === ville} onPress={() => { setVille(v); setAutre(''); }} />
        ))}
      </View>
      <TextInput
        value={autre}
        onChangeText={setAutre}
        placeholder="Autre ville"
        placeholderTextColor={C.gris}
        style={{ height: 52, borderWidth: 1, borderColor: C.gris, borderRadius: 26, paddingHorizontal: 20, fontSize: 16, color: C.texte }}
      />
      <Bouton titre="Commencer" onPress={commencer} />
    </ScrollView>
  );
}
