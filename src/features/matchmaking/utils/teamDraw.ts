/**
 * Sorteio dos times por posição.
 * Cada posição é dividida o mais igual possível entre os dois times; entre centenas de divisões
 * aleatórias, fica uma das que deixam as médias de OVR mais próximas. O resultado é só uma
 * proposta: o admin confirma e o app salva com PUT /matches/:id/teams.
 */

export interface DrawPlayer {
  id: string;
  name: string;
  position: string;
  overall: number;
}

export interface DrawResult {
  home: string[];
  away: string[];
}

export const POSITION_ORDER = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'] as const;

/** Posição desconhecida joga no meio. */
export function lineOf(position: string): (typeof POSITION_ORDER)[number] {
  return (POSITION_ORDER as readonly string[]).includes(position)
    ? (position as (typeof POSITION_ORDER)[number])
    : 'Midfielder';
}

export function teamAverage(ids: string[], overallById: Map<string, number>): number {
  if (ids.length === 0) return 0;
  return ids.reduce((sum, id) => sum + (overallById.get(id) ?? 0), 0) / ids.length;
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function dealOnce(players: DrawPlayer[], rng: () => number): DrawResult {
  const home: DrawPlayer[] = [];
  const away: DrawPlayer[] = [];
  for (const line of POSITION_ORDER) {
    const group = shuffle(players.filter((player) => lineOf(player.position) === line), rng);
    for (const player of group) {
      const homeInLine = home.filter((p) => lineOf(p.position) === line).length;
      const awayInLine = away.filter((p) => lineOf(p.position) === line).length;
      let toHome: boolean;
      if (homeInLine !== awayInLine) toHome = homeInLine < awayInLine;
      else if (home.length !== away.length) toHome = home.length < away.length;
      else toHome = rng() < 0.5;
      (toHome ? home : away).push(player);
    }
  }
  return { home: home.map((p) => p.id), away: away.map((p) => p.id) };
}

/**
 * Goleiros que vêm pelo app (o admin escolhe 0, 1 ou 2 ao marcar a partida; os outros são contratados).
 * Ficam no gol os de maior OVR entre os confirmados como goleiro; um goleiro a mais joga no meio.
 */
export function appKeeperIds(players: DrawPlayer[], appGoalkeepers = 2): Set<string> {
  return new Set(players
    .filter((player) => player.position === 'Goalkeeper')
    .sort((a, b) => b.overall - a.overall || a.id.localeCompare(b.id))
    .slice(0, appGoalkeepers)
    .map((player) => player.id));
}

/** Posição usada no sorteio e na quadra. */
export function drawPosition(player: Pick<DrawPlayer, 'id' | 'position'>, keepers: Set<string>): string {
  return player.position === 'Goalkeeper' && !keepers.has(player.id) ? 'Midfielder' : player.position;
}

/** Times que jogam com goleiro contratado: os que ficaram sem goleiro do app, até o número de contratados. */
export function hiredKeeperSides(draw: DrawResult, keepers: Set<string>, appGoalkeepers = 2): Array<'home' | 'away'> {
  let hired = 2 - appGoalkeepers;
  return (['home', 'away'] as const).filter((side) => {
    if (hired <= 0 || draw[side].some((id) => keepers.has(id))) return false;
    hired -= 1;
    return true;
  });
}

/** Média do time. Com goleiro contratado, conta só a linha (o contratado não tem nota). */
export function lineAverage(ids: string[], overallById: Map<string, number>, keepers: Set<string>, appGoalkeepers = 2): number {
  return teamAverage(appGoalkeepers === 2 ? ids : ids.filter((id) => !keepers.has(id)), overallById);
}

export function drawBalancedTeams(
  players: DrawPlayer[],
  { rng = Math.random, tries = 400, tolerance = 0.15, appGoalkeepers = 2 }: { rng?: () => number; tries?: number; tolerance?: number; appGoalkeepers?: number } = {},
): DrawResult {
  if (players.length < 2) throw new Error('São precisos pelo menos dois confirmados para sortear.');
  const keepers = appKeeperIds(players, appGoalkeepers);
  const effective = players.map((player) => ({ ...player, position: drawPosition(player, keepers) }));
  // Um só goleiro do app: sorteia a linha e ele vai para o time de média menor; o outro usa o contratado.
  const single = appGoalkeepers === 1 ? effective.find((player) => keepers.has(player.id)) : undefined;
  const pool = single ? effective.filter((player) => player.id !== single.id) : effective;
  const overallById = new Map(players.map((player) => [player.id, player.overall]));
  const options = Array.from({ length: tries }, () => {
    const result = dealOnce(pool, rng);
    const diff = Math.abs(teamAverage(result.home, overallById) - teamAverage(result.away, overallById));
    return { result, diff };
  });
  const best = Math.min(...options.map((option) => option.diff));
  const good = options.filter((option) => option.diff <= best + tolerance);
  const result = good[Math.floor(rng() * good.length)]!.result;
  if (!single) return result;
  return teamAverage(result.home, overallById) <= teamAverage(result.away, overallById)
    ? { home: [single.id, ...result.home], away: result.away }
    : { home: result.home, away: [single.id, ...result.away] };
}

/** Posição (em % da quadra) de cada atleta: banco antes do sorteio, formação depois. */
export type PitchSpot = { x: number; y: number; team: 'home' | 'away' | null };

const LINE_X: Record<(typeof POSITION_ORDER)[number], number> = {
  Goalkeeper: 7,
  Defender: 19,
  Midfielder: 31,
  Forward: 43,
};

export function benchSpots(ids: string[]): Map<string, PitchSpot> {
  const perRow = 8;
  const rows = Math.ceil(ids.length / perRow);
  const spots = new Map<string, PitchSpot>();
  ids.forEach((id, index) => {
    const row = Math.floor(index / perRow);
    const inRow = Math.min(perRow, ids.length - row * perRow);
    const col = index % perRow;
    const x = 50 - ((inRow - 1) * 10.5) / 2 + col * 10.5;
    const y = 50 - ((rows - 1) * 20) / 2 + row * 20;
    spots.set(id, { x, y, team: null });
  });
  return spots;
}

export function formationSpots(
  draw: DrawResult,
  positionById: Map<string, string>,
): Map<string, PitchSpot> {
  const spots = new Map<string, PitchSpot>();
  (['home', 'away'] as const).forEach((team) => {
    const ids = draw[team];
    for (const line of POSITION_ORDER) {
      const inLine = ids.filter((id) => lineOf(positionById.get(id) ?? '') === line);
      const n = inLine.length;
      const spread = n <= 1 ? 0 : Math.min(72, 40 * (n - 1));
      inLine.forEach((id, i) => {
        const y = n <= 1 ? 50 : 50 - spread / 2 + (i * spread) / (n - 1);
        const stagger = n > 4 ? (i % 2 === 0 ? -3 : 3) : 0;
        const x = LINE_X[line] + stagger;
        spots.set(id, { x: team === 'home' ? x : 100 - x, y, team });
      });
    }
  });
  return spots;
}
