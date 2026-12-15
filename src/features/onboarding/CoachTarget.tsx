import React, { useCallback, useEffect, useRef } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

/** Elementos que o onboarding pode destacar, por id. */
const targets = new Map<string, View>();

export const getCoachTarget = (id: string) => targets.get(id) ?? null;

/** Envolve um elemento para o destaque do onboarding achar a posição dele na tela. */
export function CoachTarget({ id, style, children }: { id: string; style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const ref = useRef<View | null>(null);
  const setRef = useCallback((node: View | null) => {
    if (node) { ref.current = node; targets.set(id, node); }
    else if (targets.get(id) === ref.current) targets.delete(id);
  }, [id]);
  useEffect(() => () => { if (targets.get(id) === ref.current) targets.delete(id); }, [id]);
  return <View ref={setRef} collapsable={false} style={style}>{children}</View>;
}
