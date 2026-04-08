// Player model
export interface Player {
  id: string;
  name: string;
  matchWins: number;
  matchLosses: number;
  matchDraws: number;
  gameWins: number;
  gameLosses: number;
  gameDraws: number;
  opponentIds: string[];
  hasBye: boolean;
  dropped: boolean;
  podNumber?: number;
}

// Computed player statistics (derived, not stored)
export interface PlayerStats {
  matchPoints: number;
  gamePoints: number;
  matchWinPercentage: number;
  gameWinPercentage: number;
  opponentMatchWinPercentage: number;
  opponentGameWinPercentage: number;
}

// Match types
export type MatchStatus = 'pending' | 'in_progress' | 'completed';

export interface Match {
  id: string;
  roundNumber: number;
  tableNumber: number;
  player1Id: string;
  player2Id: string | null; // null = bye
  player1Wins: number;
  player2Wins: number;
  draws: number;
  status: MatchStatus;
  winner: 'player1' | 'player2' | 'draw' | null;
  isBye: boolean;
}

export interface MatchResult {
  player1Wins: number;
  player2Wins: number;
  draws: number;
}

// Round types
export type RoundStatus = 'pending' | 'active' | 'completed';

export interface Round {
  roundNumber: number;
  matches: Match[];
  status: RoundStatus;
  startTime?: number; // timestamp
  endTime?: number;
}

// Tournament types
export type TournamentStatus = 'setup' | 'drafting' | 'active' | 'completed';
export type BestOf = 1 | 3 | 5;

export interface TournamentSettings {
  name: string;
  numberOfRounds: number;
  numberOfPods: number;
  bestOf: BestOf;
  roundTimeLimitMinutes: number;
}

export interface Tournament {
  id: string;
  settings: TournamentSettings;
  status: TournamentStatus;
  players: Player[];
  rounds: Round[];
  currentRound: number;
  createdAt: number; // timestamp
  updatedAt: number;
}

// Standings entry (for display)
export interface StandingsEntry {
  rank: number;
  player: Player;
  stats: PlayerStats;
  record: string; // e.g., "3-1-0"
}
