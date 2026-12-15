import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

/**
 * Onboarding: primeiro acesso (passo a passo grupo → convite → partida) e as dicas
 * que aparecem na primeira vez que a pessoa abre cada tela. Fica guardado no aparelho,
 * por atleta.
 */
export type StepKey = 'group' | 'invite' | 'match';
export const STEP_ORDER: StepKey[] = ['group', 'invite', 'match'];

export interface OnboardingData {
  /** Conta nova: mostra o checklist "Primeiros passos" no Início. */
  fresh: boolean;
  /** Passo a passo guiado ligado (destaques na interface). */
  tour: boolean;
  done: Record<StepKey, boolean>;
  /** Grupo criado no passo a passo: os passos seguintes acontecem nele. */
  groupId?: string;
  /** Marcas do passo a passo já confirmadas com "Entendi". */
  acks: Record<string, boolean>;
  /** Telas cujas dicas já apareceram. */
  seenTips: Record<string, boolean>;
}

export const EMPTY_ONBOARDING: OnboardingData = {
  fresh: false,
  tour: false,
  done: { group: false, invite: false, match: false },
  acks: {},
  seenTips: {},
};

export const nextStep = (data: OnboardingData): StepKey | null => STEP_ORDER.find((k) => !data.done[k]) ?? null;

const storageKey = (athleteId: string) => `onboarding_v1:${athleteId}`;

interface OnboardingState {
  athleteId: string | null;
  loaded: boolean;
  data: OnboardingData;
  /** Tela "Bola rolando!" depois do último passo. */
  celebrate: boolean;
  hydrate: (athleteId: string) => Promise<void>;
  update: (patch: (data: OnboardingData) => OnboardingData) => void;
  setCelebrate: (value: boolean) => void;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  athleteId: null,
  loaded: false,
  data: EMPTY_ONBOARDING,
  celebrate: false,
  hydrate: async (athleteId) => {
    if (get().athleteId === athleteId && get().loaded) return;
    set({ athleteId, loaded: false, data: EMPTY_ONBOARDING, celebrate: false });
    let data = EMPTY_ONBOARDING;
    try {
      const raw = await AsyncStorage.getItem(storageKey(athleteId));
      if (raw) data = { ...EMPTY_ONBOARDING, ...(JSON.parse(raw) as Partial<OnboardingData>) };
    } catch {
      data = EMPTY_ONBOARDING;
    }
    // Uma ação feita enquanto carregava (ex.: cadastro) vale mais que o que estava guardado.
    if (get().athleteId === athleteId && !get().loaded) set({ data, loaded: true });
  },
  update: (patch) => {
    const { athleteId, data } = get();
    const next = patch(data);
    set({ data: next, loaded: true });
    if (athleteId) void AsyncStorage.setItem(storageKey(athleteId), JSON.stringify(next)).catch(() => undefined);
  },
  setCelebrate: (celebrate) => set({ celebrate }),
}));

/* ---------- Ações usadas pelas telas ---------- */

/** Logo depois do cadastro: conta nova, sem passo a passo ligado (a tela de boas-vindas decide). */
export function startOnboarding(athleteId: string) {
  useOnboardingStore.setState({ athleteId, loaded: true, celebrate: false });
  useOnboardingStore.getState().update((d) => ({ ...EMPTY_ONBOARDING, seenTips: d.seenTips, fresh: true }));
}

export function setTour(tour: boolean) {
  useOnboardingStore.getState().update((d) => ({ ...d, tour }));
}

/** Esconde o checklist do Início (quem só joga ou já sabe usar). */
export function dismissFirstSteps() {
  useOnboardingStore.getState().update((d) => ({ ...d, fresh: false, tour: false }));
}

/** Marca um passo como feito. No último, com o passo a passo ligado, abre a comemoração. */
export function completeStep(step: StepKey, extra?: { groupId?: string }) {
  const store = useOnboardingStore.getState();
  if (!store.data.fresh || store.data.done[step]) return;
  store.update((d) => ({ ...d, done: { ...d.done, [step]: true }, ...(extra?.groupId ? { groupId: extra.groupId } : {}) }));
  const after = useOnboardingStore.getState().data;
  if (!nextStep(after)) {
    if (after.tour) store.setCelebrate(true);
    else store.update((d) => ({ ...d, fresh: false }));
  }
}

export function finishOnboarding() {
  const store = useOnboardingStore.getState();
  store.setCelebrate(false);
  store.update((d) => ({ ...d, fresh: false, tour: false }));
}

export function ackMark(key: string) {
  useOnboardingStore.getState().update((d) => ({ ...d, acks: { ...d.acks, [key]: true } }));
}

export function markTipsSeen(screen: string) {
  useOnboardingStore.getState().update((d) => ({ ...d, seenTips: { ...d.seenTips, [screen]: true } }));
}

/** Perfil → "Ver dicas de novo". */
export function resetTips() {
  useOnboardingStore.getState().update((d) => ({ ...d, seenTips: {} }));
}
