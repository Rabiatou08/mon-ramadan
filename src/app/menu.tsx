import { useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { jourDuRamadan } from '@/lib/dates';
import { ajouterPlat, lirePlats, modifierPlat, Moment, supprimerPlat } from '@/lib/menus';
import { C, S } from '@/lib/theme';

type Edition = { moment: Moment; position: number } | null;

export default function EcranMenu() {
  const insets = useSafeAreaInsets();
  const [jour, setJour] = useState(jourDuRamadan() ?? 1);
  const [saisie, setSaisie] = useState<Record<Moment, string>>({ iftar: '', sahur: '' });
  const [edition, setEdition] = useState<Edition>(null);
  const [, setVersion] = useState(0);
  const rafraichir = () => setVersion((v) => v + 1);

  function changerJour(n: number) {
    setJour(Math.min(30, Math.max(1, n)));
    setEdition(null);
    setSaisie({ iftar: '', sahur: '' });
  }

  function valider(moment: Moment) {
    const nom = saisie[moment].trim();
    if (!nom) return;
    if (edition?.moment === moment) modifierPlat(jour, moment, edition.position, nom);
    else ajouterPlat(jour, moment, nom);
    setSaisie({ ...saisie, [moment]: '' });
    setEdition(null);
    rafraichir();
  }

  function retirer(moment: Moment, position: number) {
    supprimerPlat(jour, moment, position);
    setEdition(null);
    setSaisie({ ...saisie, [moment]: '' });
    rafraichir();
  }

  function section(moment: Moment, titre: string) {
    return (
      <View style={{ gap: 10 }}>
        <Text style={S.sousTitre}>{titre}</Text>
        {lirePlats(jour, moment).map((plat, position) => (
          <View key={`${position}-${plat.nom}`} style={[S.carte, S.ligne]}>
            <Pressable
              style={{ flex: 1 }}
              onPress={() => {
                setEdition({ moment, position });
                setSaisie({ ...saisie, [moment]: plat.nom });
              }}>
              <Text style={[S.texte, S.gras]}>{plat.nom}</Text>
            </Pressable>
            <Pressable onPress={() => retirer(moment, position)} hitSlop={12}>
              <Text style={{ color: C.orangeFonce, fontSize: 18 }}>✕</Text>
            </Pressable>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={saisie[moment]}
            onChangeText={(t) => setSaisie({ ...saisie, [moment]: t })}
            onSubmitEditing={() => valider(moment)}
            placeholder="Nom du plat"
            placeholderTextColor={C.gris}
            style={{ flex: 1, borderWidth: 1, borderColor: C.gris, borderRadius: 12, padding: 12, fontSize: 16, backgroundColor: C.blanc, color: C.texte }}
          />
          <Pressable style={S.bouton} onPress={() => valider(moment)}>
            <Text style={S.boutonTexte}>{edition?.moment === moment ? 'Modifier' : 'Ajouter'}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={S.page}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[S.contenu, { paddingTop: insets.top + 16 }]}>
      <Text style={S.titre}>Mes menus</Text>
      <Image
        source={require('@/assets/images/iftar.png')}
        style={{ width: '100%', height: undefined, aspectRatio: 1200 / 520, borderRadius: 16 }}
      />
      <View style={S.ligne}>
        <Pressable style={S.bouton} onPress={() => changerJour(jour - 1)}>
          <Text style={S.boutonTexte}>‹</Text>
        </Pressable>
        <Text style={[S.texte, S.gras]}>Jour {jour} du ramadan</Text>
        <Pressable style={S.bouton} onPress={() => changerJour(jour + 1)}>
          <Text style={S.boutonTexte}>›</Text>
        </Pressable>
      </View>
      {section('iftar', 'Iftar')}
      {section('sahur', 'Sahur')}
    </ScrollView>
  );
}
