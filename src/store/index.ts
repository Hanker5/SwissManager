import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Tournament,
  TournamentSettings,
  Player,
  Match,
  MatchResult,
  Round,
  StandingsEntry,
  BestOf,
} from '../types';
import { generateId } from '../utils/helpers';
import { createStandingsEntries } from '../utils/tiebreakers';
import { createRound, assignPods } from '../utils/pairing';

interface TournamentStore {
  // State
  tournament: Tournament | null;

  // Setup Actions
  createTournament: (settings: TournamentSettings) => void;
  updateSettings: (settings: Partial<TournamentSettings>) => void;
  addPlayer: (name: string) => void;
  removePlayer: (playerId: string) => void;
  assignPlayerPods: () => void;

  // Tournament Actions
  startTournament: () => void;
  startRound: () => void;
  reportMatchResult: (matchId: string, result: MatchResult) => void;
  completeRound: () => void;
  dropPlayer: (playerId: string) => void;
  completeTournament: () => void;

  // Computed
  getCurrentRound: () => Round | null;
  getStandings: () => StandingsEntry[];
  canStartNextRound: () => boolean;
  isRoundComplete: () => boolean;

  // Persistence
  resetTournament: () => void;
}

function createEmptyPlayer(name: string): Player {
  return {
    id: generateId(),
    name,
    matchWins: 0,
    matchLosses: 0,
    matchDraws: 0,
    gameWins: 0,
    gameLosses: 0,
    gameDraws: 0,
    opponentIds: [],
    hasBye: false,
    dropped: false,
  };
}

function determineMatchWinner(
  result: MatchResult,
  bestOf: BestOf
): 'player1' | 'player2' | 'draw' | null {
  const winsNeeded = Math.ceil(bestOf / 2);

  if (result.player1Wins >= winsNeeded) return 'player1';
  if (result.player2Wins >= winsNeeded) return 'player2';

  // If both have same wins and can't reach winsNeeded, it's a draw
  const totalGames = result.player1Wins + result.player2Wins + result.draws;
  if (totalGames >= bestOf) {
    if (result.player1Wins === result.player2Wins) return 'draw';
    return result.player1Wins > result.player2Wins ? 'player1' : 'player2';
  }

  return null; // Match not complete
}

export const useTournamentStore = create<TournamentStore>()(
  persist(
    (set, get) => ({
      tournament: null,

      createTournament: (settings) => {
        set({
          tournament: {
            id: generateId(),
            settings,
            status: 'setup',
            players: [],
            rounds: [],
            currentRound: 0,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        });
      },

      updateSettings: (newSettings) => {
        const { tournament } = get();
        if (!tournament) return;

        set({
          tournament: {
            ...tournament,
            settings: { ...tournament.settings, ...newSettings },
            updatedAt: Date.now(),
          },
        });
      },

      addPlayer: (name) => {
        const { tournament } = get();
        if (!tournament) return;

        const trimmedName = name.trim();
        if (!trimmedName) return;

        // Check for duplicate names
        if (tournament.players.some(p => p.name.toLowerCase() === trimmedName.toLowerCase())) {
          return;
        }

        set({
          tournament: {
            ...tournament,
            players: [...tournament.players, createEmptyPlayer(trimmedName)],
            updatedAt: Date.now(),
          },
        });
      },

      removePlayer: (playerId) => {
        const { tournament } = get();
        if (!tournament || tournament.status !== 'setup') return;

        set({
          tournament: {
            ...tournament,
            players: tournament.players.filter(p => p.id !== playerId),
            updatedAt: Date.now(),
          },
        });
      },

      assignPlayerPods: () => {
        const { tournament } = get();
        if (!tournament) return;

        const playersWithPods = assignPods(tournament.players, tournament.settings.numberOfPods);

        set({
          tournament: {
            ...tournament,
            players: playersWithPods,
            status: 'drafting',
            updatedAt: Date.now(),
          },
        });
      },

      startTournament: () => {
        const { tournament } = get();
        if (!tournament) return;

        // Create first round
        const firstRound = createRound(tournament.players, [], 1);
        firstRound.status = 'active';
        firstRound.startTime = Date.now();

        // Update player opponent tracking for the first round
        const updatedPlayers = [...tournament.players];
        for (const match of firstRound.matches) {
          if (match.isBye) {
            const player = updatedPlayers.find(p => p.id === match.player1Id);
            if (player) {
              player.hasBye = true;
              player.matchWins += 1;
              player.gameWins += 2;
            }
          }
        }

        set({
          tournament: {
            ...tournament,
            status: 'active',
            rounds: [firstRound],
            currentRound: 1,
            players: updatedPlayers,
            updatedAt: Date.now(),
          },
        });
      },

      startRound: () => {
        const { tournament } = get();
        if (!tournament) return;

        const nextRoundNumber = tournament.currentRound + 1;
        if (nextRoundNumber > tournament.settings.numberOfRounds) return;

        const newRound = createRound(tournament.players, tournament.rounds, nextRoundNumber);
        newRound.status = 'active';
        newRound.startTime = Date.now();

        // Update player opponent tracking for byes
        const updatedPlayers = [...tournament.players];
        for (const match of newRound.matches) {
          if (match.isBye) {
            const player = updatedPlayers.find(p => p.id === match.player1Id);
            if (player) {
              player.hasBye = true;
              player.matchWins += 1;
              player.gameWins += 2;
            }
          }
        }

        set({
          tournament: {
            ...tournament,
            rounds: [...tournament.rounds, newRound],
            currentRound: nextRoundNumber,
            players: updatedPlayers,
            updatedAt: Date.now(),
          },
        });
      },

      reportMatchResult: (matchId, result) => {
        const { tournament } = get();
        if (!tournament) return;

        const currentRound = tournament.rounds[tournament.currentRound - 1];
        if (!currentRound) return;

        const matchIndex = currentRound.matches.findIndex(m => m.id === matchId);
        if (matchIndex === -1) return;

        const match = currentRound.matches[matchIndex];
        if (match.isBye) return; // Can't report bye matches

        const winner = determineMatchWinner(result, tournament.settings.bestOf);

        const updatedMatch: Match = {
          ...match,
          player1Wins: result.player1Wins,
          player2Wins: result.player2Wins,
          draws: result.draws,
          status: winner ? 'completed' : 'in_progress',
          winner,
        };

        // Update players if match is complete
        const updatedPlayers = [...tournament.players];
        if (winner && match.status !== 'completed') {
          const player1 = updatedPlayers.find(p => p.id === match.player1Id);
          const player2 = match.player2Id ? updatedPlayers.find(p => p.id === match.player2Id) : null;

          if (player1 && player2) {
            // Track opponents
            if (!player1.opponentIds.includes(player2.id)) {
              player1.opponentIds.push(player2.id);
            }
            if (!player2.opponentIds.includes(player1.id)) {
              player2.opponentIds.push(player1.id);
            }

            // Update game stats
            player1.gameWins += result.player1Wins;
            player1.gameLosses += result.player2Wins;
            player1.gameDraws += result.draws;

            player2.gameWins += result.player2Wins;
            player2.gameLosses += result.player1Wins;
            player2.gameDraws += result.draws;

            // Update match stats
            if (winner === 'player1') {
              player1.matchWins += 1;
              player2.matchLosses += 1;
            } else if (winner === 'player2') {
              player1.matchLosses += 1;
              player2.matchWins += 1;
            } else {
              player1.matchDraws += 1;
              player2.matchDraws += 1;
            }
          }
        }

        const updatedMatches = [...currentRound.matches];
        updatedMatches[matchIndex] = updatedMatch;

        const updatedRounds = [...tournament.rounds];
        updatedRounds[tournament.currentRound - 1] = {
          ...currentRound,
          matches: updatedMatches,
        };

        set({
          tournament: {
            ...tournament,
            rounds: updatedRounds,
            players: updatedPlayers,
            updatedAt: Date.now(),
          },
        });
      },

      completeRound: () => {
        const { tournament } = get();
        if (!tournament) return;

        const currentRound = tournament.rounds[tournament.currentRound - 1];
        if (!currentRound) return;

        const updatedRounds = [...tournament.rounds];
        updatedRounds[tournament.currentRound - 1] = {
          ...currentRound,
          status: 'completed',
          endTime: Date.now(),
        };

        set({
          tournament: {
            ...tournament,
            rounds: updatedRounds,
            updatedAt: Date.now(),
          },
        });
      },

      dropPlayer: (playerId) => {
        const { tournament } = get();
        if (!tournament) return;

        const updatedPlayers = tournament.players.map(p =>
          p.id === playerId ? { ...p, dropped: true } : p
        );

        // If player has pending match, opponent wins by default
        const currentRound = tournament.rounds[tournament.currentRound - 1];
        if (currentRound?.status === 'active') {
          const matchIndex = currentRound.matches.findIndex(
            m => m.status !== 'completed' && (m.player1Id === playerId || m.player2Id === playerId)
          );

          if (matchIndex !== -1) {
            const match = currentRound.matches[matchIndex];
            const droppingPlayer1 = match.player1Id === playerId;

            const result: MatchResult = droppingPlayer1
              ? { player1Wins: 0, player2Wins: 2, draws: 0 }
              : { player1Wins: 2, player2Wins: 0, draws: 0 };

            // Report the result to update stats
            set({ tournament: { ...tournament, players: updatedPlayers, updatedAt: Date.now() } });
            get().reportMatchResult(match.id, result);
            return;
          }
        }

        set({
          tournament: {
            ...tournament,
            players: updatedPlayers,
            updatedAt: Date.now(),
          },
        });
      },

      completeTournament: () => {
        const { tournament } = get();
        if (!tournament) return;

        set({
          tournament: {
            ...tournament,
            status: 'completed',
            updatedAt: Date.now(),
          },
        });
      },

      getCurrentRound: () => {
        const { tournament } = get();
        if (!tournament || tournament.currentRound === 0) return null;
        return tournament.rounds[tournament.currentRound - 1] || null;
      },

      getStandings: () => {
        const { tournament } = get();
        if (!tournament) return [];
        return createStandingsEntries(tournament.players, tournament.currentRound);
      },

      canStartNextRound: () => {
        const { tournament, isRoundComplete } = get();
        if (!tournament) return false;
        if (tournament.currentRound >= tournament.settings.numberOfRounds) return false;
        return isRoundComplete();
      },

      isRoundComplete: () => {
        const { tournament } = get();
        if (!tournament || tournament.currentRound === 0) return false;

        const currentRound = tournament.rounds[tournament.currentRound - 1];
        if (!currentRound) return false;

        return currentRound.matches.every(m => m.status === 'completed');
      },

      resetTournament: () => {
        set({ tournament: null });
      },
    }),
    {
      name: 'swiss-tournament-storage',
      partialize: (state) => ({ tournament: state.tournament }),
    }
  )
);
