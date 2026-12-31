import { useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bouton } from '@/lib/composants';
import { jourDuRamadan } from '@/lib/dates';
import { ajouterPlat, lirePlats, modifierPlat, Moment, supprimerPlat } from '@/lib/menus';
import { C, S } from '@/lib/theme';

const JOURS = Array.from({ length: 30 }, (_, i) => i + 1);

export default function EcranMenu() {
  const insets = useSafeAreaInsets();
  const [jour, setJour] = useState(jourDuRamadan() ?? 1);
  const [moment, setMoment] = useState<Moment>('iftar');
  const [saisie, setSaisie] = useState('');
  const [position, setPosition] = useState<number | null>(null);
  const [, setVersion] = useState(0);

  function reinitialiser() {
    setSaisie('');
    setPosition(null);
    setVersion((v) => v + 1);
  }

  function valider() {
    const nom = saisie.trim();
    if (!nom) return;
    if (position === null) ajouterPlat(jour, moment, nom);
    else modifierPlat(jour, moment, position, nom);
    reinitialiser();
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.blanc }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Text style={S.titre}>Menu</Text>

      <FlatList
        horizontal
        data={JOURS}
        keyExtractor={String}
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={jour - 1}
        getItemLayout={(_, index) => ({ length: 62, offset: 62 * index, index })}
        extraData={jour}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => { setJour(item); reinitialiser(); }}
            style={{
              width: 54, height: 60, marginRight: 8, borderRadius: 27, borderWidth: 1, borderColor: C.bleu,
              alignItems: 'center', justifyContent: 'center', backgroundColor: item === jour ? C.bleu : C.blanc,
            }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: item === jour ? C.blanc : C.bleu }}>{item}</Text>
          </Pressable>
        )}
      />

      <View style={{ flexDirection: 'row', backgroundColor: C.creme, borderRadius: 26, padding: 4 }}>
        {(['iftar', 'sahur'] as const).map((m) => (
          <Pressable
            key={m}
            onPress={() => { setMoment(m); reinitialiser(); }}
            style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: m === moment ? C.blanc : 'transparent' }}>
            <Text style={[S.texte, S.gras]}>{m === 'iftar' ? 'Iftar' : 'Sahur'}</Text>
          </Pressable>
        ))}
      </View>

      <View>
        {lirePlats(jour, moment).map((plat, i) => (
          <View key={`${i}-${plat.nom}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, borderBottomWidth: 1, borderBottomColor: '#E0EFE6' }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.orange }} />
            <Pressable style={{ flex: 1, paddingVertical: 12 }} onPress={() => { setPosition(i); setSaisie(plat.nom); }}>
              <Text style={[S.texte, { fontSize: 18 }]}>{plat.nom}</Text>
            </Pressable>
            <Pressable
              accessibilityLabel={`Supprimer ${plat.nom}`}
              hitSlop={12}
              onPress={() => { supprimerPlat(jour, moment, i); reinitialiser(); }}>
              <Text style={{ color: C.gris, fontSize: 18 }}>✕</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <TextInput
        value={saisie}
        onChangeText={setSaisie}
        onSubmitEditing={valider}
        placeholder="Nom du plat"
        placeholderTextColor={C.gris}
        style={{ height: 52, borderWidth: 1, borderColor: C.gris, borderRadius: 26, paddingHorizontal: 20, fontSize: 16, color: C.texte }}
      />
      <Bouton titre={position === null ? '+ Ajouter un plat' : 'Modifier le plat'} onPress={valider} />
    </ScrollView>
  );
}
