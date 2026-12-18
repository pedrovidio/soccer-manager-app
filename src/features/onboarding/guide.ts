import { nextStep, OnboardingData, StepKey } from './onboardingStore';

/**
 * Uma marca aponta para um elemento da tela (target) e explica o que fazer.
 * tap: a pessoa toca no próprio elemento para seguir (o resto da tela fica bloqueado).
 * Sem tap, o balão tem "Entendi" (passo a passo) ou "Próxima" (dicas).
 */
export interface GuideMark {
  key: string;
  target: string | null;
  title: string;
  text: string;
  tap?: boolean;
}

export type GuideScreen =
  | 'home' | 'groups' | 'marketplace' | 'ranking' | 'financial' | 'profile' | 'edit-profile'
  | 'group-home' | 'group-members' | 'group-matches' | 'group-finance' | 'invite'
  | 'create-group' | 'create-match' | 'match-home' | 'draw-teams' | 'guests' | 'live';

export interface GuideContext {
  isAdmin?: boolean;
  /** Criar grupo: 1 = configurações, 2 = participantes. */
  step?: number;
  /** Partida sendo editada (não é a criação do passo a passo). */
  editing?: boolean;
}

export const STEPS: { key: StepKey; icon: string; title: string; text: string }[] = [
  { key: 'group', icon: 'people', title: 'Crie o grupo', text: 'Nome, mensalidade, valor do avulso e PIX. Leva 1 minuto.' },
  { key: 'invite', icon: 'logo-whatsapp', title: 'Chame a galera pelo WhatsApp', text: 'Um link só, que serve até para quem ainda não tem o app.' },
  { key: 'match', icon: 'football', title: 'Marque a partida', text: 'Dia, hora, local e vagas. O grupo é convocado na hora.' },
];

export const stepNumber = (key: StepKey) => STEPS.findIndex((s) => s.key === key) + 1;

/** Marca do passo a passo para esta tela, ou null. */
export function tourMarkFor(screen: GuideScreen, data: OnboardingData, ctx: GuideContext = {}): GuideMark | null {
  if (!data.fresh || !data.tour) return null;
  const next = nextStep(data);
  if (!next) return null;
  const ack = (m: GuideMark) => (data.acks[m.key] ? null : m);
  const tap = (m: Omit<GuideMark, 'tap'>): GuideMark => ({ ...m, tap: true });

  if (screen === 'home') {
    const step = STEPS[stepNumber(next) - 1];
    return tap({ key: `home-${next}`, target: 'first-steps-next', title: step.title, text: 'Toque aqui para continuar de onde parou.' });
  }

  if (next === 'group') {
    if (screen === 'groups') return tap({ key: 'groups-add', target: 'groups-add', title: 'Crie o seu grupo', text: 'O grupo junta os atletas, as cobranças e os jogos da sua pelada.' });
    if (screen === 'create-group') {
      if ((ctx.step ?? 1) === 1) {
        return ack({ key: 'cg-form', target: 'cg-form', title: 'Só o nome é obrigatório', text: 'Mensalidade, valor do avulso e PIX deixam a cobrança clara para todo mundo. Dá para preencher ou mudar depois.' })
          ?? tap({ key: 'cg-next', target: 'cg-next', title: 'Próximo: participantes', text: 'Preencha e toque em Continuar, no fim da tela.' });
      }
      return tap({ key: 'cg-submit', target: 'cg-submit', title: 'Pode criar sem ninguém', text: 'Aqui você acha quem já usa o app. O resto da galera você chama pelo WhatsApp no próximo passo.' });
    }
  }

  if (next === 'invite') {
    if (screen === 'group-home') return tap({ key: 'gh-invite', target: 'gh-invite', title: 'Grupo criado! Agora, a galera', text: 'Toque em Convidar.' });
    if (screen === 'invite') return tap({ key: 'inv-share', target: 'inv-share', title: 'Convite pelo WhatsApp', text: 'Este botão gera o link do grupo. A busca abaixo serve para quem já está no app.' });
  }

  if (next === 'match') {
    if (screen === 'invite') return tap({ key: 'inv-back', target: 'inv-back', title: 'Convite enviado', text: 'Volte ao grupo para marcar a partida.' });
    if (screen === 'group-home') return tap({ key: 'gh-match', target: 'gh-match', title: 'Último passo: o jogo', text: 'Toque em Nova partida.' });
    if (screen === 'create-match' && !ctx.editing) {
      return ack({ key: 'cm-keepers', target: 'cm-keepers', title: 'Goleiro de aluguel?', text: 'Se o goleiro é de aluguel (vem de fora do app), marque em "Vai ter goleiro de aluguel?". Ele não ocupa vaga nem entra no sorteio.' })
        ?? ack({ key: 'cm-recurring', target: 'cm-recurring', title: 'Jogo toda semana?', text: 'Com o jogo fixo, a próxima partida é marcada sozinha quando esta termina.' })
        ?? tap({ key: 'cm-save', target: 'cm-save', title: 'Marque a partida', text: 'Todo mundo do grupo recebe a convocação e confirma presença pelo app.' });
    }
  }
  return null;
}

interface Tip { target: string | null; title: string; text: string; admin?: boolean; athlete?: boolean }

/** Dicas do primeiro acesso de cada tela. */
export const TIPS: Record<GuideScreen, Tip[]> = {
  home: [
    { target: 'home-tabs', title: 'Seus jogos', text: 'Os próximos jogos de todos os seus grupos. Toque num jogo para confirmar presença.' },
    { target: 'home-bell', title: 'Convites e avisos', text: 'Convite de grupo, vaga avulsa e lembrete de pagamento chegam aqui.' },
  ],
  groups: [
    { target: null, title: 'Seus grupos', text: 'Toque num grupo para ver membros, jogos e o caixa. A estrela fixa o grupo no topo daqui e do Início.' },
    { target: 'groups-add', title: 'Mais uma pelada?', text: 'Crie outro grupo por aqui.' },
  ],
  marketplace: [
    { target: null, title: 'Jogar fora do seu grupo', text: 'Aqui ficam as vagas que os grupos te ofereceram e os jogos perto de você com vaga para avulso.' },
  ],
  ranking: [
    { target: null, title: 'Ranking do grupo', text: 'Vitória vale 3 pontos e empate vale 1. Cada grupo tem o seu ranking.' },
  ],
  financial: [
    { target: null, title: 'Suas cobranças', text: 'Veja o que vence, pague pelo PIX do grupo e avise que pagou. O admin confere e dá baixa.' },
  ],
  profile: [
    { target: 'profile-sticker', title: 'Sua figurinha', text: 'Tire a foto: o app recorta o fundo e monta a figurinha com o seu OVR.' },
  ],
  'edit-profile': [
    { target: null, title: 'Seu perfil', text: 'Posição, nível e atributos ajudam o sorteio a montar times equilibrados.' },
  ],
  'group-home': [
    { target: 'gh-quick', admin: true, title: 'Atalhos de quem organiza', text: 'Convidar, marcar partida e o caixa, a um toque.' },
    { target: null, title: 'Resumo do grupo', text: 'Membros, partidas e o próximo jogo. Toque num quadro para abrir.' },
  ],
  'group-members': [
    { target: null, title: 'Membros', text: 'Toque em alguém para ver o perfil. Quem organiza também promove, bloqueia ou remove pelos três pontinhos.' },
  ],
  'group-matches': [
    { target: null, title: 'Jogos do grupo', text: 'Os próximos jogos e os que já aconteceram. Toque num jogo para ver os detalhes.' },
  ],
  'group-finance': [
    { target: null, title: 'Caixa do grupo', text: 'Confira quem pagou, veja quem está devendo e registre saídas, como o aluguel da quadra.' },
  ],
  invite: [
    { target: 'inv-share', title: 'Convite pelo WhatsApp', text: 'Gera um link do grupo. Serve até para quem ainda não tem o app.' },
  ],
  'create-group': [
    { target: null, title: 'Novo grupo', text: 'Só o nome é obrigatório. Cobranças e PIX dá para ajustar depois.' },
  ],
  'create-match': [
    { target: 'cm-keepers', title: 'Goleiro de aluguel?', text: 'Se o goleiro é de aluguel (vem de fora do app), marque em "Vai ter goleiro de aluguel?". Ele não ocupa vaga nem entra no sorteio.' },
    { target: 'cm-recurring', title: 'Jogo fixo', text: 'A próxima partida é marcada sozinha quando esta termina.' },
  ],
  'match-home': [
    { target: null, title: 'A partida', text: 'Aqui você confirma presença, vê quem vai e, depois do jogo, dá as notas.' },
  ],
  'draw-teams': [
    { target: null, title: 'Sorteio na quadra', text: 'O app equilibra os times por posição e nota. Sorteie quantas vezes quiser antes de confirmar.' },
  ],
  guests: [
    { target: null, title: 'Vagas para avulsos', text: 'Defina vagas, distância e nível. O convite vai só para quem se encaixa.' },
  ],
  live: [
    { target: null, title: 'Placar ao vivo', text: 'O admin marca os gols durante o jogo e todo mundo acompanha.' },
  ],
};

/** Dicas desta tela para o papel da pessoa, se ainda não apareceram. */
export function tipsFor(screen: GuideScreen, data: OnboardingData, ctx: GuideContext = {}): GuideMark[] {
  if (data.seenTips[screen]) return [];
  if (data.fresh && data.tour) return []; // o passo a passo já está orientando
  if (data.fresh && (screen === 'home' || screen === 'groups')) return []; // o checklist já orienta
  return TIPS[screen]
    .filter((t) => (!t.admin || ctx.isAdmin) && (!t.athlete || !ctx.isAdmin))
    .map((t, i) => ({ key: `tip-${screen}-${i}`, target: t.target, title: t.title, text: t.text }));
}
