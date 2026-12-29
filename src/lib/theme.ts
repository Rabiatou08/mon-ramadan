import { StyleSheet } from 'react-native';

export const C = {
  bleu: '#0B6B46',
  orange: '#C9A227',
  orangeClair: '#F3D98B',
  orangeFonce: '#7A5B00',
  creme: '#EAF5EE',
  fond: '#F7FBF8',
  texte: '#12291F',
  gris: '#4C6358',
  blanc: '#FFFFFF',
};

export const S = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.fond },
  contenu: { paddingHorizontal: 24, paddingBottom: 40, gap: 14 },
  titre: { fontSize: 28, fontWeight: '700', color: C.bleu },
  sousTitre: { fontSize: 18, fontWeight: '700', color: C.texte, marginTop: 6 },
  carte: { backgroundColor: C.blanc, borderRadius: 16, padding: 18, gap: 8 },
  ligne: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  texte: { fontSize: 16, color: C.texte },
  gras: { fontWeight: '700' },
  bouton: { backgroundColor: C.bleu, borderRadius: 12, padding: 14, alignItems: 'center' },
  boutonTexte: { color: C.blanc, fontSize: 16, fontWeight: '600' },
});
