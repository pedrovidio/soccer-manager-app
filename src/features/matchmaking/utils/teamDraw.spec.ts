import { appKeeperIds, benchSpots, drawBalancedTeams, DrawPlayer, drawPosition, formationSpots, hiredKeeperSides, lineOf, teamAverage } from './teamDraw';

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const p = (id: string, position: string, overall: number): DrawPlayer => ({ id, name: id, position, overall });

const sixteen: DrawPlayer[] = [
  p('g1', 'Goalkeeper', 89), p('g2', 'Goalkeeper', 71),
  p('d1', 'Defender', 55), p('d2', 'Defender', 68), p('d3', 'Defender', 70), p('d4', 'Defender', 54),
  p('m1', 'Midfielder', 74), p('m2', 'Midfielder', 77), p('m3', 'Midfielder', 71), p('m4', 'Midfielder', 72),
  p('m5', 'Midfielder', 52), p('m6', 'Midfielder', 73),
  p('f1', 'Forward', 97), p('f2', 'Forward', 75), p('f3', 'Forward', 78), p('f4', 'Forward', 79),
];

describe('drawBalancedTeams', () => {
  it('splits every position evenly and keeps the averages close', () => {
    const result = drawBalancedTeams(sixteen, { rng: seeded(7) });
    const position = new Map(sixteen.map((player) => [player.id, player.position]));
    const overall = new Map(sixteen.map((player) => [player.id, player.overall]));

    expect(result.home).toHaveLength(8);
    expect(result.away).toHaveLength(8);
    expect(new Set([...result.home, ...result.away]).size).toBe(16);
    for (const line of ['Goalkeeper', 'Defender', 'Midfielder', 'Forward']) {
      const home = result.home.filter((id) => position.get(id) === line).length;
      const away = result.away.filter((id) => position.get(id) === line).length;
      expect(home).toBe(away);
    }
    expect(Math.abs(teamAverage(result.home, overall) - teamAverage(result.away, overall))).toBeLessThan(1);
  });

  it('keeps team sizes within one with an odd number of players', () => {
    const fifteen = sixteen.slice(0, 15);
    const result = drawBalancedTeams(fifteen, { rng: seeded(3) });
    expect(Math.abs(result.home.length - result.away.length)).toBe(1);
    expect(result.home.length + result.away.length).toBe(15);
  });

  it('can give a different split when drawn again', () => {
    const rng = seeded(11);
    const splits = new Set(Array.from({ length: 6 }, () => drawBalancedTeams(sixteen, { rng }).home.sort().join(',')));
    expect(splits.size).toBeGreaterThan(1);
  });

  it('refuses to draw with fewer than two players', () => {
    expect(() => drawBalancedTeams([p('a', 'Forward', 70)])).toThrow();
  });
});

describe('pitch spots', () => {
  it('puts unknown positions in midfield', () => {
    expect(lineOf('Undefined')).toBe('Midfielder');
  });

  it('places the home team on the left half and the away team on the right', () => {
    const draw = drawBalancedTeams(sixteen, { rng: seeded(5) });
    const spots = formationSpots(draw, new Map(sixteen.map((player) => [player.id, player.position])));
    draw.home.forEach((id) => expect(spots.get(id)!.x).toBeLessThan(50));
    draw.away.forEach((id) => expect(spots.get(id)!.x).toBeGreaterThan(50));
  });

  it('lines the bench up inside the pitch', () => {
    const spots = benchSpots(sixteen.map((player) => player.id));
    spots.forEach((spot) => {
      expect(spot.team).toBeNull();
      expect(spot.x).toBeGreaterThan(0);
      expect(spot.x).toBeLessThan(100);
    });
  });
});

describe('goleiros contratados', () => {
  const overall = new Map(sixteen.map((player) => [player.id, player.overall]));

  it('com um goleiro do app, ele vai para o time de média menor e o outro time joga com o contratado', () => {
    const result = drawBalancedTeams(sixteen, { rng: seeded(3), appGoalkeepers: 1 });
    const keepers = appKeeperIds(sixteen, 1);
    const all = [...result.home, ...result.away];

    expect([...keepers]).toEqual(['g1']);
    expect(new Set(all).size).toBe(16);
    const keeperSide = result.home.includes('g1') ? 'home' : 'away';
    const other = keeperSide === 'home' ? 'away' : 'home';
    const lineOnly = (ids: string[]) => teamAverage(ids.filter((id) => id !== 'g1'), overall);
    expect(lineOnly(result[keeperSide])).toBeLessThanOrEqual(lineOnly(result[other]));
    expect(hiredKeeperSides(result, keepers, 1)).toEqual([other]);
  });

  it('sem goleiro do app, os goleiros confirmados jogam na linha e os dois times usam contratado', () => {
    const keepers = appKeeperIds(sixteen, 0);
    const result = drawBalancedTeams(sixteen, { rng: seeded(5), appGoalkeepers: 0 });

    expect(keepers.size).toBe(0);
    expect(drawPosition(sixteen[0]!, keepers)).toBe('Midfielder');
    expect(hiredKeeperSides(result, keepers, 0)).toEqual(['home', 'away']);
  });

  it('com os dois do app, ninguém usa contratado', () => {
    const keepers = appKeeperIds(sixteen, 2);
    const result = drawBalancedTeams(sixteen, { rng: seeded(9) });

    expect(hiredKeeperSides(result, keepers, 2)).toEqual([]);
  });
});
