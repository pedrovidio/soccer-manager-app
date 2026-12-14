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

export function drawBalancedTeams(
  players: DrawPlayer[],
  { rng = Math.random, tries = 400, tolerance = 0.15 }: { rng?: () => number; tries?: number; tolerance?: number } = {},
): DrawResult {
  if (players.length < 2) throw new Error('São precisos pelo menos dois confirmados para sortear.');
  const overallById = new Map(players.map((player) => [player.id, player.overall]));
  const options = Array.from({ length: tries }, () => {
    const result = dealOnce(players, rng);
    const diff = Math.abs(teamAverage(result.home, overallById) - teamAverage(result.away, overallById));
    return { result, diff };
  });
  const best = Math.min(...options.map((option) => option.diff));
  const good = options.filter((option) => option.diff <= best + tolerance);
  return good[Math.floor(rng() * good.length)]!.result;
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
