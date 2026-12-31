import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { C } from './theme';

export function Bouton({ titre, onPress, plein = true }: { titre: string; onPress: () => void; plein?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 52, borderRadius: 26, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: C.bleu, backgroundColor: plein ? C.bleu : C.blanc, opacity: pressed ? 0.7 : 1,
      })}>
      <Text style={{ color: plein ? C.blanc : C.bleu, fontSize: 17, fontWeight: '700' }}>{titre}</Text>
    </Pressable>
  );
}

export function Puce({ titre, choisi, onPress }: { titre: string; choisi?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        minHeight: 44, minWidth: 44, borderRadius: 22, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: C.bleu, backgroundColor: choisi ? C.bleu : C.blanc,
      }}>
      <Text style={{ color: choisi ? C.blanc : C.bleu, fontWeight: '600', fontSize: 15 }}>{titre}</Text>
    </Pressable>
  );
}

// Un point par unité, disposés en cercle. Ceux déjà faits sont remplis.
export function Anneau({ total, fait, taille, children }: { total: number; fait: number; taille: number; children: ReactNode }) {
  const point = Math.min(14, (Math.PI * taille) / total - 5);
  const rayon = (taille - point) / 2;
  return (
    <View style={{ width: taille, height: taille, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
      {Array.from({ length: total }, (_, i) => {
        const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
        return (
          <View
            key={i}
            style={{
              position: 'absolute', width: point, height: point, borderRadius: point / 2,
              left: rayon + rayon * Math.cos(angle), top: rayon + rayon * Math.sin(angle),
              backgroundColor: i < fait ? C.orange : '#D5E8DD',
            }}
          />
        );
      })}
      {children}
    </View>
  );
}
