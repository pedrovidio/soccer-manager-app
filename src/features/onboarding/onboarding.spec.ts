import { tipsFor, tourMarkFor } from './guide';
import {
  ackMark, completeStep, EMPTY_ONBOARDING, finishOnboarding, OnboardingData, resetTips, setTour, startOnboarding, useOnboardingStore,
} from './onboardingStore';

const fresh = (patch: Partial<OnboardingData> = {}): OnboardingData => ({ ...EMPTY_ONBOARDING, fresh: true, tour: true, ...patch });

describe('tourMarkFor', () => {
  it('não mostra nada para quem não está no primeiro acesso', () => {
    expect(tourMarkFor('home', EMPTY_ONBOARDING)).toBeNull();
    expect(tourMarkFor('home', fresh({ tour: false }))).toBeNull();
  });

  it('segue a ordem grupo → convite → partida', () => {
    expect(tourMarkFor('groups', fresh())?.target).toBe('groups-add');
    expect(tourMarkFor('group-home', fresh())).toBeNull(); // grupo ainda não existe

    const afterGroup = fresh({ done: { group: true, invite: false, match: false } });
    expect(tourMarkFor('group-home', afterGroup)?.target).toBe('gh-invite');
    expect(tourMarkFor('invite', afterGroup)?.target).toBe('inv-share');

    const afterInvite = fresh({ done: { group: true, invite: true, match: false } });
    expect(tourMarkFor('group-home', afterInvite)?.target).toBe('gh-match');
    expect(tourMarkFor('invite', afterInvite)?.target).toBe('inv-back');
  });

  it('em criar grupo, explica o formulário uma vez e depois aponta o Continuar', () => {
    expect(tourMarkFor('create-group', fresh(), { step: 1 })).toMatchObject({ target: 'cg-form' });
    expect(tourMarkFor('create-group', fresh(), { step: 1 })?.tap).toBeFalsy();
    expect(tourMarkFor('create-group', fresh({ acks: { 'cg-form': true } }), { step: 1 })).toMatchObject({ target: 'cg-next', tap: true });
    expect(tourMarkFor('create-group', fresh(), { step: 2 })?.target).toBe('cg-submit');
  });

  it('em marcar partida, fala de goleiro e jogo fixo antes do botão, e nunca na edição', () => {
    const d = fresh({ done: { group: true, invite: true, match: false } });
    expect(tourMarkFor('create-match', d)?.target).toBe('cm-keepers');
    expect(tourMarkFor('create-match', { ...d, acks: { 'cm-keepers': true } })?.target).toBe('cm-recurring');
    expect(tourMarkFor('create-match', { ...d, acks: { 'cm-keepers': true, 'cm-recurring': true } })?.target).toBe('cm-save');
    expect(tourMarkFor('create-match', d, { editing: true })).toBeNull();
  });

  it('no Início, aponta o próximo item do checklist', () => {
    expect(tourMarkFor('home', fresh())).toMatchObject({ key: 'home-group', target: 'first-steps-next', tap: true });
  });
});

describe('tipsFor', () => {
  it('mostra as dicas da tela só uma vez', () => {
    expect(tipsFor('ranking', EMPTY_ONBOARDING).length).toBe(1);
    expect(tipsFor('ranking', { ...EMPTY_ONBOARDING, seenTips: { ranking: true } })).toEqual([]);
  });

  it('separa as dicas de quem organiza', () => {
    expect(tipsFor('group-home', EMPTY_ONBOARDING, { isAdmin: true }).length).toBe(2);
    expect(tipsFor('group-home', EMPTY_ONBOARDING, { isAdmin: false }).length).toBe(1);
  });

  it('não mostra dicas durante o passo a passo, nem no Início e em Grupos com o checklist', () => {
    expect(tipsFor('ranking', fresh())).toEqual([]);
    expect(tipsFor('home', fresh({ tour: false }))).toEqual([]);
    expect(tipsFor('ranking', fresh({ tour: false })).length).toBe(1);
  });
});

describe('onboardingStore', () => {
  beforeEach(() => useOnboardingStore.setState({ athleteId: null, loaded: false, data: EMPTY_ONBOARDING, celebrate: false }));

  it('cadastro começa a conta nova, guardando as dicas já vistas', () => {
    useOnboardingStore.setState({ athleteId: 'a1', loaded: true, data: { ...EMPTY_ONBOARDING, seenTips: { ranking: true } } });
    startOnboarding('a1');
    const { data } = useOnboardingStore.getState();
    expect(data.fresh).toBe(true);
    expect(data.tour).toBe(false);
    expect(data.seenTips).toEqual({ ranking: true });
  });

  it('o último passo com o passo a passo ligado abre a comemoração', () => {
    startOnboarding('a1');
    setTour(true);
    completeStep('group', { groupId: 'g1' });
    completeStep('invite');
    expect(useOnboardingStore.getState().celebrate).toBe(false);
    completeStep('match');
    expect(useOnboardingStore.getState().celebrate).toBe(true);
    expect(useOnboardingStore.getState().data.groupId).toBe('g1');
    finishOnboarding();
    expect(useOnboardingStore.getState().data.fresh).toBe(false);
    expect(useOnboardingStore.getState().celebrate).toBe(false);
  });

  it('sem o passo a passo, terminar os passos só esconde o checklist', () => {
    startOnboarding('a1');
    completeStep('group');
    completeStep('invite');
    completeStep('match');
    expect(useOnboardingStore.getState().celebrate).toBe(false);
    expect(useOnboardingStore.getState().data.fresh).toBe(false);
  });

  it('não marca passos de quem não é conta nova', () => {
    useOnboardingStore.setState({ athleteId: 'a1', loaded: true, data: EMPTY_ONBOARDING });
    completeStep('match');
    expect(useOnboardingStore.getState().data.done.match).toBe(false);
  });

  it('"Ver dicas de novo" zera as dicas vistas', () => {
    startOnboarding('a1');
    ackMark('cg-form');
    useOnboardingStore.getState().update((d) => ({ ...d, seenTips: { home: true } }));
    resetTips();
    expect(useOnboardingStore.getState().data.seenTips).toEqual({});
    expect(useOnboardingStore.getState().data.acks).toEqual({ 'cg-form': true });
  });
});
