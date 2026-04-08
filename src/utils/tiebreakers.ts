import type { Player, PlayerStats, StandingsEntry } from '../types';

// Minimum win percentage per MTG rules
const MIN_WIN_PERCENTAGE = 0.33;

export function calculateMatchPoints(player: Player): number {
  return (player.matchWins * 3) + player.matchDraws;
}

export function calculateGamePoints(player: Player): number {
  return (player.gameWins * 3) + player.gameDraws;
}

export function calculateMatchWinPercentage(player: Player, roundsPlayed: number): number {
  if (roundsPlayed === 0) return MIN_WIN_PERCENTAGE;

  const maxPoints = roundsPlayed * 3;
  const percentage = calculateMatchPoints(player) / maxPoints;

  return Math.max(percentage, MIN_WIN_PERCENTAGE);
}

export function calculateGameWinPercentage(player: Player): number {
  const gamesPlayed = player.gameWins + player.gameLosses + player.gameDraws;
  if (gamesPlayed === 0) return MIN_WIN_PERCENTAGE;

  const maxPoints = gamesPlayed * 3;
  const percentage = calculateGamePoints(player) / maxPoints;

  return Math.max(percentage, MIN_WIN_PERCENTAGE);
}

export function calculateOpponentMatchWinPercentage(
  player: Player,
  allPlayers: Map<string, Player>,
  currentRound: number
): number {
  // Exclude bye rounds - opponentIds only contains real opponents
  const opponents = player.opponentIds
    .map(id => allPlayers.get(id))
    .filter((p): p is Player => p !== undefined);

  if (opponents.length === 0) return MIN_WIN_PERCENTAGE;

  const sum = opponents.reduce((acc, opp) => {
    return acc + calculateMatchWinPercentage(opp, currentRound);
  }, 0);

  return sum / opponents.length;
}

export function calculateOpponentGameWinPercentage(
  player: Player,
  allPlayers: Map<string, Player>
): number {
  const opponents = player.opponentIds
    .map(id => allPlayers.get(id))
    .filter((p): p is Player => p !== undefined);

  if (opponents.length === 0) return MIN_WIN_PERCENTAGE;

  const sum = opponents.reduce((acc, opp) => {
    return acc + calculateGameWinPercentage(opp);
  }, 0);

  return sum / opponents.length;
}

export function calculatePlayerStats(
  player: Player,
  allPlayers: Map<string, Player>,
  currentRound: number
): PlayerStats {
  return {
    matchPoints: calculateMatchPoints(player),
    gamePoints: calculateGamePoints(player),
    matchWinPercentage: calculateMatchWinPercentage(player, currentRound),
    gameWinPercentage: calculateGameWinPercentage(player),
    opponentMatchWinPercentage: calculateOpponentMatchWinPercentage(player, allPlayers, currentRound),
    opponentGameWinPercentage: calculateOpponentGameWinPercentage(player, allPlayers),
  };
}

// Sort standings by: Points > OMW% > GW% > OGW%
export function sortStandings(entries: StandingsEntry[]): StandingsEntry[] {
  return [...entries].sort((a, b) => {
    // 1. Match Points (descending)
    if (a.stats.matchPoints !== b.stats.matchPoints) {
      return b.stats.matchPoints - a.stats.matchPoints;
    }

    // 2. OMW% (descending)
    if (a.stats.opponentMatchWinPercentage !== b.stats.opponentMatchWinPercentage) {
      return b.stats.opponentMatchWinPercentage - a.stats.opponentMatchWinPercentage;
    }

    // 3. GW% (descending)
    if (a.stats.gameWinPercentage !== b.stats.gameWinPercentage) {
      return b.stats.gameWinPercentage - a.stats.gameWinPercentage;
    }

    // 4. OGW% (descending)
    return b.stats.opponentGameWinPercentage - a.stats.opponentGameWinPercentage;
  });
}

export function createStandingsEntries(
  players: Player[],
  currentRound: number
): StandingsEntry[] {
  const playersMap = new Map(players.map(p => [p.id, p]));

  const entries: StandingsEntry[] = players.map(player => ({
    rank: 0, // Will be set after sorting
    player,
    stats: calculatePlayerStats(player, playersMap, currentRound),
    record: `${player.matchWins}-${player.matchLosses}-${player.matchDraws}`,
  }));

  return sortStandings(entries).map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}
