import React, { memo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena, Colors, Radius, Spacing } from '@ui/tokens/theme';
import { formatPositionLabel } from '@features/athletes/utils/positionLabel';

/** Cartão do perfil no formato normal: usado quando a foto veio da galeria. */
type Props = {
  name: string;
  overall: number;
  photoUrl: string;
  isPremium: boolean;
  position: string;
  status: string;
  onEdit: () => void;
};

const GOLD = '#E3B341';

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  Ativo: { bg: Colors.successLight, color: Colors.successDark },
  Lesionado: { bg: Colors.warningLight, color: Colors.warningDark },
  Inadimplente: { bg: Colors.errorLight, color: Colors.errorDark },
};

function overallColor(overall: number) {
  return overall >= 70 ? Colors.success : overall >= 50 ? Colors.warning : Colors.error;
}

function ProfileHeroComponent({ name, overall, photoUrl, isPremium, position, status, onEdit }: Props) {
  const statusStyle = STATUS_STYLE[status] ?? STATUS_STYLE.Ativo;

  return (
    <View style={[s.card, isPremium && s.cardPremium]} testID="profile-hero-photo">
      <TouchableOpacity style={s.editBtn} onPress={onEdit} accessibilityRole="button" accessibilityLabel="Editar perfil">
        <Ionicons name="create-outline" size={18} color={Arena.text} />
      </TouchableOpacity>
      <View>
        <Image accessibilityLabel={`Foto de ${name}`} source={{ uri: photoUrl }} style={[s.avatar, isPremium && s.avatarPremium]} />
        {isPremium ? (
          <View style={s.star}><Ionicons name="star" size={12} color="#3A2A00" /></View>
        ) : null}
      </View>
      <Text style={s.name}>{name}</Text>
      <Text style={s.position}>{formatPositionLabel(position)}</Text>
      <View style={s.row}>
        <View style={[s.ovr, { backgroundColor: overallColor(overall) }]}>
          <Text style={s.ovrNum}>{overall}</Text>
          <Text style={s.ovrLbl}>OVR</Text>
        </View>
        <View style={[s.pill, { backgroundColor: statusStyle.bg }]}>
          <Text style={[s.pillText, { color: statusStyle.color }]}>{status}</Text>
        </View>
        <View style={[s.plan, isPremium ? s.planPremium : s.planFree]}>
          <Ionicons name={isPremium ? 'star' : 'leaf-outline'} size={12} color={isPremium ? '#3A2A00' : Arena.textSubtle} />
          <Text style={[s.planText, { color: isPremium ? '#3A2A00' : Arena.textSubtle }]}>{isPremium ? 'Premium' : 'Free'}</Text>
        </View>
      </View>
    </View>
  );
}

export const ProfileHero = memo(ProfileHeroComponent);

const s = StyleSheet.create({
  card: { backgroundColor: Arena.card, borderRadius: Radius.r16, borderWidth: 1, borderColor: Arena.neonBorder, alignItems: 'center', paddingVertical: 28, paddingHorizontal: Spacing.lg, gap: 6 },
  cardPremium: { borderColor: GOLD, borderWidth: 1.5 },
  editBtn: { position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: 17, backgroundColor: Arena.cardSoft, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: Arena.neonSoft, marginBottom: 4, borderWidth: 1, borderColor: Arena.line },
  avatarPremium: { borderWidth: 3, borderColor: GOLD },
  star: { position: 'absolute', right: -2, bottom: 2, width: 24, height: 24, borderRadius: 12, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: Arena.card },
  name: { fontSize: 21, fontWeight: '900', color: Arena.text },
  position: { fontSize: 13, color: Arena.textMuted, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  ovr: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.r999, paddingHorizontal: 14, paddingVertical: 6 },
  ovrNum: { fontSize: 18, fontWeight: '800', color: Colors.white },
  ovrLbl: { fontSize: 11, fontWeight: '600', color: Colors.white },
  pill: { borderRadius: Radius.r999, paddingHorizontal: 12, paddingVertical: 6 },
  pillText: { fontSize: 12, fontWeight: '700' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Radius.r999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 6 },
  planPremium: { backgroundColor: GOLD, borderColor: GOLD },
  planFree: { backgroundColor: Arena.cardSoft, borderColor: Arena.line },
  planText: { fontSize: 12, fontWeight: '800' },
});
