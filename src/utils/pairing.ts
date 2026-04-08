import type { Player, Match, Round } from '../types';
import { generateId, shuffleArray } from './helpers';
import { calculateMatchPoints } from './tiebreakers';

// Create a match between two players
function createMatch(
  player1: Player,
  player2: Player,
  roundNumber: number,
  tableNumber: number
): Match {
  return {
    id: generateId(),
    roundNumber,
    tableNumber,
    player1Id: player1.id,
    player2Id: player2.id,
    player1Wins: 0,
    player2Wins: 0,
    draws: 0,
    status: 'pending',
    winner: null,
    isBye: false,
  };
}

// Create a bye match for a player
function createByeMatch(
  player: Player,
  roundNumber: number,
  tableNumber: number
): Match {
  return {
    id: generateId(),
    roundNumber,
    tableNumber,
    player1Id: player.id,
    player2Id: null,
    player1Wins: 2,
    player2Wins: 0,
    draws: 0,
    status: 'completed',
    winner: 'player1',
    isBye: true,
  };
}

// Round 1: Random pairing
export function pairRoundOne(players: Player[], roundNumber: number = 1): Match[] {
  const activePlayers = players.filter(p => !p.dropped);
  const shuffled = shuffleArray(activePlayers);
  const matches: Match[] = [];
  let tableNumber = 1;

  for (let i = 0; i < shuffled.length; i += 2) {
    if (i + 1 < shuffled.length) {
      matches.push(createMatch(shuffled[i], shuffled[i + 1], roundNumber, tableNumber));
    } else {
      // Odd player gets a bye
      matches.push(createByeMatch(shuffled[i], roundNumber, tableNumber));
    }
    tableNumber++;
  }

  return matches;
}

// Get all previous pairings as a map of player ID to set of opponent IDs
function getPreviousPairings(rounds: Round[]): Map<string, Set<string>> {
  const pairings = new Map<string, Set<string>>();

  for (const round of rounds) {
    for (const match of round.matches) {
      if (match.isBye || !match.player2Id) continue;

      // Add both directions
      if (!pairings.has(match.player1Id)) {
        pairings.set(match.player1Id, new Set());
      }
      if (!pairings.has(match.player2Id)) {
        pairings.set(match.player2Id, new Set());
      }

      pairings.get(match.player1Id)!.add(match.player2Id);
      pairings.get(match.player2Id)!.add(match.player1Id);
    }
  }

  return pairings;
}

// Select player for bye: lowest ranked player who hasn't had a bye
function selectByePlayer(sortedPlayers: Player[]): Player | null {
  // Iterate from lowest score upward
  for (let i = sortedPlayers.length - 1; i >= 0; i--) {
    const player = sortedPlayers[i];
    if (!player.hasBye) {
      return player;
    }
  }

  // Fallback: lowest ranked player (everyone has had a bye)
  return sortedPlayers[sortedPlayers.length - 1];
}

// Calculate pairing weight (higher = better pairing)
function calculatePairingWeight(
  p1: Player,
  p2: Player,
  previousPairings: Map<string, Set<string>>
): number {
  let weight = 1000; // Base weight

  // PENALTY: Already played each other (-900, effectively prevents)
  if (previousPairings.get(p1.id)?.has(p2.id)) {
    weight -= 900;
  }

  // PENALTY: Different match point totals
  const pointDiff = Math.abs(calculateMatchPoints(p1) - calculateMatchPoints(p2));
  weight -= pointDiff * 100;

  // BONUS: Same score bracket (+50)
  if (calculateMatchPoints(p1) === calculateMatchPoints(p2)) {
    weight += 50;
  }

  return weight;
}

// Swiss pairing using greedy weighted matching
export function pairSwissRound(
  players: Player[],
  previousRounds: Round[],
  roundNumber: number
): Match[] {
  const activePlayers = players.filter(p => !p.dropped);

  // Sort by match points (descending)
  const sorted = [...activePlayers].sort(
    (a, b) => calculateMatchPoints(b) - calculateMatchPoints(a)
  );

  const previousPairings = getPreviousPairings(previousRounds);
  const matches: Match[] = [];
  const paired = new Set<string>();
  let tableNumber = 1;

  // Handle bye if odd number of players
  let byePlayer: Player | null = null;
  if (sorted.length % 2 === 1) {
    byePlayer = selectByePlayer(sorted);
    if (byePlayer) {
      paired.add(byePlayer.id);
    }
  }

  // Greedy pairing: for each unpaired player, find best available opponent
  for (const player of sorted) {
    if (paired.has(player.id)) continue;

    let bestOpponent: Player | null = null;
    let bestWeight = -Infinity;

    // Find best unpaired opponent
    for (const opponent of sorted) {
      if (opponent.id === player.id) continue;
      if (paired.has(opponent.id)) continue;

      const weight = calculatePairingWeight(player, opponent, previousPairings);
      if (weight > bestWeight) {
        bestWeight = weight;
        bestOpponent = opponent;
      }
    }

    if (bestOpponent) {
      matches.push(createMatch(player, bestOpponent, roundNumber, tableNumber));
      paired.add(player.id);
      paired.add(bestOpponent.id);
      tableNumber++;
    }
  }

  // Add bye match at the end
  if (byePlayer) {
    matches.push(createByeMatch(byePlayer, roundNumber, tableNumber));
  }

  return matches;
}

// Create a new round with pairings
export function createRound(
  players: Player[],
  previousRounds: Round[],
  roundNumber: number
): Round {
  const matches = roundNumber === 1
    ? pairRoundOne(players, roundNumber)
    : pairSwissRound(players, previousRounds, roundNumber);

  return {
    roundNumber,
    matches,
    status: 'pending',
  };
}

// Assign players to pods
export function assignPods(players: Player[], numberOfPods: number): Player[] {
  const shuffled = shuffleArray([...players]);
  const playersPerPod = Math.ceil(players.length / numberOfPods);

  return shuffled.map((player, index) => ({
    ...player,
    podNumber: Math.floor(index / playersPerPod) + 1,
  }));
}

// Get players in a specific pod
export function getPodPlayers(players: Player[], podNumber: number): Player[] {
  return players.filter(p => p.podNumber === podNumber);
}
