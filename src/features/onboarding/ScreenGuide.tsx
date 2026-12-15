import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useAuthStore } from '@features/auth/useAuthStore';
import { CoachOverlay } from './CoachOverlay';
import { GuideContext, GuideMark, GuideScreen, stepNumber, tipsFor, tourMarkFor } from './guide';
import { ackMark, markTipsSeen, nextStep, setTour, useOnboardingStore } from './onboardingStore';

/** Carrega o onboarding do atleta logado (chamado no layout do app). */
export function useOnboardingHydration() {
  const athleteId = useAuthStore((s) => s.athleteId);
  const hydrate = useOnboardingStore((s) => s.hydrate);
  useEffect(() => { if (athleteId) void hydrate(athleteId); }, [athleteId, hydrate]);
}

/**
 * Coloque no fim da tela (dentro da View raiz). Mostra a marca do passo a passo,
 * ou as dicas do primeiro acesso a esta tela.
 */
export function ScreenGuide({ screen, ...ctx }: { screen: GuideScreen } & GuideContext) {
  const loaded = useOnboardingStore((s) => s.loaded);
  const data = useOnboardingStore((s) => s.data);
  const celebrate = useOnboardingStore((s) => s.celebrate);
  const [tips, setTips] = useState<GuideMark[] | null>(null);
  const [tipIdx, setTipIdx] = useState(0);

  const tour = loaded && !celebrate ? tourMarkFor(screen, data, ctx) : null;

  // Dicas: decididas uma vez, quando a tela abre. Já contam como vistas.
  useEffect(() => {
    if (!loaded || tips !== null) return;
    const list = tipsFor(screen, data, ctx);
    setTips(list);
    if (list.length) markTipsSeen(screen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, screen]);

  if (!loaded || celebrate) return null;

  if (tour) {
    const step = nextStep(data);
    return (
      <CoachOverlay
        mark={tour}
        kind="tour"
        head={`Passo ${step ? stepNumber(step) : 3} de 3`}
        primaryLabel={tour.tap ? undefined : 'Entendi'}
        onPrimary={() => ackMark(tour.key)}
        secondaryLabel="Sair do passo a passo"
        onSecondary={() => setTour(false)}
      />
    );
  }

  const tip = tips?.[tipIdx];
  if (!tip || (data.fresh && data.tour)) return null;
  const last = tipIdx >= (tips?.length ?? 0) - 1;
  return (
    <CoachOverlay
      mark={tip}
      kind="tip"
      head={tips!.length > 1 ? `Dica ${tipIdx + 1} de ${tips!.length}` : 'Dica'}
      primaryLabel={last ? 'Entendi' : 'Próxima'}
      onPrimary={() => setTipIdx((i) => i + 1)}
      secondaryLabel={last ? undefined : 'Pular dicas'}
      onSecondary={() => setTipIdx(99)}
    />
  );
}

/** Tela inteira com as dicas do primeiro acesso por cima (para telas sem destaque em elementos). */
export function WithScreenGuide({ screen, children }: { screen: GuideScreen; children: React.ReactNode }) {
  return (
    <View style={{ flex: 1 }}>
      {children}
      <ScreenGuide screen={screen} />
    </View>
  );
}
