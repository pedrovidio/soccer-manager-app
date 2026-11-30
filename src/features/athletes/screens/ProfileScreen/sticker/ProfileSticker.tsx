import React, { memo, useEffect } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { formatPositionLabel } from '@features/athletes/utils/positionLabel';
import { StickerVariant } from './stickerVariant';
import { stickerStyles as s, STICKER_STATUS } from './stickerStyles';

export type ProfileStickerProps = {
  variant: StickerVariant;
  name: string;
  overall: number;
  /** Recorte sem fundo (foto tirada pelo app). Sem ele, aparece a silhueta. */
  stickerPhotoUrl?: string | null;
  position: string;
  status: string;
  rankGlobal: number;
  points: number;
  goals: number;
  isRankingLoading: boolean;
  onEdit: () => void;
};

function ProfileStickerComponent(props: ProfileStickerProps) {
  return (
    <View style={s.wrap} testID={`profile-sticker-${props.variant}`}>
      <TouchableOpacity
        style={s.editBtn}
        onPress={props.onEdit}
        accessibilityRole="button"
        accessibilityLabel="Editar perfil"
      >
        <Ionicons name="create-outline" size={18} color="#F8FAFC" />
      </TouchableOpacity>
      {props.variant === 'shine' ? <ShineSticker {...props} /> : <AlbumSticker {...props} />}
    </View>
  );
}

export const ProfileSticker = memo(ProfileStickerComponent);

/* ---------- Foto do atleta ou silhueta ---------- */

function StickerPhoto({ stickerPhotoUrl, shirt, collar }: { stickerPhotoUrl?: string | null; shirt: string; collar: string }) {
  if (stickerPhotoUrl) {
    return <Image source={{ uri: stickerPhotoUrl }} style={s.photoImage} resizeMode="contain" accessibilityIgnoresInvertColors />;
  }
  return (
    <View style={s.silhouette} pointerEvents="none">
      <View style={s.silHead} />
      <View style={s.silNeck} />
      <View style={[s.silJersey, { backgroundColor: shirt }]}>
        <View style={[s.silCollar, { borderTopColor: collar }]} />
      </View>
    </View>
  );
}

function rankNumber(rankGlobal: number, isLoading: boolean) {
  if (isLoading || rankGlobal <= 0) return '--';
  return String(rankGlobal).padStart(2, '0');
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return { first: '', rest: name };
  return { first: parts[0], rest: parts.slice(1).join(' ') };
}

/* ---------- Figurinha de álbum (perfil normal) ---------- */

function AlbumSticker({ name, overall, stickerPhotoUrl, position, status, rankGlobal, points, goals, isRankingLoading }: ProfileStickerProps) {
  const stamp = STICKER_STATUS[status] ?? STICKER_STATUS.Ativo;

  return (
    <>
      <View style={s.albumPaper} accessible accessibilityLabel={`Figurinha de ${name}, overall ${overall}, ${status}`}>
        <View style={s.albumHead}>
          <View style={s.albumNo}><Text style={s.albumNoText}>{rankNumber(rankGlobal, isRankingLoading)}</Text></View>
          <Text style={s.albumBrand} numberOfLines={1}>Não Fico Sem Jogar</Text>
          <Ionicons name="shield" size={18} color="#1F9D55" />
        </View>
        <View style={s.albumPhoto}>
          <View style={s.albumPhotoGlow} />
          <StickerPhoto stickerPhotoUrl={stickerPhotoUrl} shirt="#1F9D55" collar="#0B2A1A" />
          <View style={s.albumOvr}>
            <Text style={s.albumOvrNum}>{overall}</Text>
            <Text style={s.albumOvrLbl}>OVR</Text>
          </View>
          <View style={[s.albumStamp, { borderColor: stamp.color }]}>
            <Text style={[s.albumStampText, { color: stamp.color }]}>{status}</Text>
          </View>
        </View>
        <View style={s.albumRibbon}>
          <Text style={s.albumRibbonText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{name}</Text>
        </View>
        <View style={s.albumFoot}>
          <Text style={s.albumFootText}>{formatPositionLabel(position)}</Text>
          <View style={s.albumDot} />
          <Text style={s.albumFootText}>{points} pts</Text>
          <View style={s.albumDot} />
          <Text style={s.albumFootText}>{goals} gols</Text>
        </View>
      </View>
      <View style={s.freeTag}>
        <Ionicons name="leaf-outline" size={12} color="rgba(248,250,252,0.6)" />
        <Text style={s.freeTagText}>Free</Text>
      </View>
    </>
  );
}

/* ---------- Figurinha brilhante (Premium) ---------- */

function ShineSticker({ name, overall, stickerPhotoUrl, position, status, rankGlobal, points, goals, isRankingLoading }: ProfileStickerProps) {
  const { first, rest } = splitName(name);
  const abbr = formatPositionLabel(position).slice(0, 3).toUpperCase();
  const alert = status !== 'Ativo' ? STICKER_STATUS[status] : undefined;

  return (
    <View style={s.shineFrame}>
      <View style={s.shineInner} accessible accessibilityLabel={`Figurinha Premium de ${name}, overall ${overall}, ${status}`}>
        <View style={s.shineGlow} />
        <View style={s.shineCorner}>
          <Text style={s.shineOvr}>{overall}</Text>
          <Text style={s.shinePos}>{abbr}</Text>
          <Ionicons name="shield" size={20} color="rgba(248,250,252,0.7)" style={{ marginTop: 6 }} />
        </View>
        <View style={s.shineTier}>
          <Ionicons name="star" size={10} color="#3A2A00" />
          <Text style={s.shineTierText}>Premium</Text>
        </View>
        <View style={s.shinePhoto}>
          <StickerPhoto stickerPhotoUrl={stickerPhotoUrl} shirt="#D7FF45" collar="#0C1518" />
        </View>
        <View style={s.shineName}>
          {first ? <Text style={s.shineFirst}>{first}</Text> : null}
          <Text style={s.shineRest} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{rest}</Text>
        </View>
        <View style={s.shineNums}>
          <ShineNum value={isRankingLoading || rankGlobal <= 0 ? '--' : `#${rankGlobal}`} label="Ranking" />
          <ShineNum value={String(points)} label="Pontos" divider />
          <ShineNum value={String(goals)} label="Gols" divider />
        </View>
        {alert ? (
          <View style={s.shineAlert}>
            <Ionicons name="alert-circle" size={13} color="#FCA5A5" />
            <Text style={s.shineAlertText}>{status}</Text>
          </View>
        ) : null}
        <Glare />
      </View>
    </View>
  );
}

function ShineNum({ value, label, divider }: { value: string; label: string; divider?: boolean }) {
  return (
    <View style={[s.shineNum, divider && s.shineNumDivider]}>
      <Text style={s.shineNumValue}>{value}</Text>
      <Text style={s.shineNumLabel}>{label}</Text>
    </View>
  );
}

/* Faixa de brilho que atravessa a figurinha; parada quando o sistema pede menos movimento. */
function Glare() {
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(-260);

  useEffect(() => {
    if (reduceMotion) return;
    x.value = withRepeat(
      withSequence(
        withTiming(-260, { duration: 0 }),
        withDelay(700, withTiming(260, { duration: 2600, easing: Easing.inOut(Easing.quad) })),
      ),
      -1,
    );
  }, [reduceMotion, x]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { rotate: '18deg' }] }));

  if (reduceMotion) return null;
  return <Animated.View pointerEvents="none" style={[s.glare, style]} />;
}
