import React, { memo, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, LayoutChangeEvent, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PitchSpot } from '@features/matchmaking/utils/teamDraw';
import { DOT, s, TEAM_COLORS } from './DrawTeamsScreen.styles';

type PitchPlayer = { id: string; name: string; position: string };

type DrawPitchProps = {
  players: PitchPlayer[];
  spots: Map<string, PitchSpot>;
  meId: string;
  benchLabel?: string;
  /** Times com goleiro contratado (fora do app): aparece um marcador tracejado no gol. */
  hiredKeepers?: Array<'home' | 'away'>;
};

/** Quadra vista de cima: cada atleta é uma bolinha que corre do banco (ou do time anterior) até a nova posição. */
function DrawPitchComponent({ players, spots, meId, benchLabel, hiredKeepers = [] }: DrawPitchProps) {
  const [width, setWidth] = useState(0);
  const height = width * 0.625;
  const positions = useRef(new Map<string, Animated.ValueXY>()).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!width) return;
    const animations: Animated.CompositeAnimation[] = [];
    players.forEach((player, index) => {
      const spot = spots.get(player.id);
      if (!spot) return;
      const target = { x: (spot.x / 100) * width - DOT / 2, y: (spot.y / 100) * height - DOT / 2 };
      const current = positions.get(player.id);
      if (!current) {
        positions.set(player.id, new Animated.ValueXY(target));
        return;
      }
      animations.push(Animated.timing(current, {
        toValue: target,
        duration: reduceMotion ? 0 : 700,
        delay: reduceMotion ? 0 : index * 35,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }));
    });
    Animated.parallel(animations).start();
  }, [height, players, positions, reduceMotion, spots, width]);

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.width;
    if (Math.abs(next - width) < 1) return;
    positions.clear();
    setWidth(next);
  };

  const sorted = players.some((player) => spots.get(player.id)?.team);

  return (
    <View style={[s.pitch, { height: height || undefined }]} onLayout={onLayout}>
      {Array.from({ length: 8 }, (_, i) => (
        <View key={i} style={[s.stripe, { left: `${i * 12.5}%`, backgroundColor: i % 2 === 0 ? '#12301F' : '#0F2A1B' }]} />
      ))}
      <View style={s.lineOuter} />
      <View style={s.lineHalf} />
      <View style={[s.lineCircle, { width: width * 0.1625, height: width * 0.1625, marginLeft: -width * 0.08125, marginTop: -width * 0.08125 }]} />
      <View style={[s.lineBox, { left: '2.5%' }]} />
      <View style={[s.lineBox, { right: '2.5%' }]} />
      <View style={[s.lineSmallBox, { left: '2.5%' }]} />
      <View style={[s.lineSmallBox, { right: '2.5%' }]} />

      {width > 0 && players.map((player) => {
        const position = positions.get(player.id);
        if (!position) return null;
        const team = spots.get(player.id)?.team;
        const colors = team ? TEAM_COLORS[team] : TEAM_COLORS.bench;
        return (
          <Animated.View
            key={player.id}
            accessibilityLabel={player.name}
            style={[s.dot, { backgroundColor: colors.bg, borderColor: colors.ring, transform: position.getTranslateTransform() }]}
          >
            {player.position === 'Goalkeeper' && <View style={s.dotKeeper} />}
            {player.id === meId && <View style={s.dotMe} />}
            <Text style={[s.dotText, { color: colors.text }]}>{player.name.slice(0, 2)}</Text>
          </Animated.View>
        );
      })}

      {sorted && width > 0 && hiredKeepers.map((side) => (
        <View
          key={side}
          accessibilityLabel="Goleiro contratado"
          style={[s.hiredKeeper, { left: ((side === 'home' ? 7 : 93) / 100) * width - DOT / 2, top: height / 2 - DOT / 2 }]}
        >
          <Ionicons name="hand-left" size={12} color="#FBBF24" />
        </View>
      ))}

      {!sorted && benchLabel ? (
        <View style={s.benchTag}><Text style={s.benchTagText}>{benchLabel}</Text></View>
      ) : null}
    </View>
  );
}

export const DrawPitch = memo(DrawPitchComponent);
