import { useState } from 'react';
import { Modal, Button } from '../common';
import type { Match, Player, BestOf, MatchResult } from '../../types';

interface MatchResultModalProps {
  match: Match;
  players: Map<string, Player>;
  bestOf: BestOf;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (result: MatchResult) => void;
}

export function MatchResultModal({
  match,
  players,
  bestOf,
  isOpen,
  onClose,
  onSubmit,
}: MatchResultModalProps) {
  const [player1Wins, setPlayer1Wins] = useState(match.player1Wins);
  const [player2Wins, setPlayer2Wins] = useState(match.player2Wins);
  const [draws, setDraws] = useState(match.draws);

  const player1 = players.get(match.player1Id);
  const player2 = match.player2Id ? players.get(match.player2Id) : null;

  const winsNeeded = Math.ceil(bestOf / 2);
  const totalGames = player1Wins + player2Wins + draws;

  const isValidResult = () => {
    // At least one player has enough wins, or all games played
    return (
      player1Wins >= winsNeeded ||
      player2Wins >= winsNeeded ||
      totalGames >= bestOf
    );
  };

  const handleSubmit = () => {
    onSubmit({ player1Wins, player2Wins, draws });
    onClose();
  };

  const incrementWins = (player: 1 | 2) => {
    if (totalGames >= bestOf) return;
    if (player === 1 && player1Wins < winsNeeded) {
      setPlayer1Wins((w) => w + 1);
    } else if (player === 2 && player2Wins < winsNeeded) {
      setPlayer2Wins((w) => w + 1);
    }
  };

  const decrementWins = (player: 1 | 2) => {
    if (player === 1 && player1Wins > 0) {
      setPlayer1Wins((w) => w - 1);
    } else if (player === 2 && player2Wins > 0) {
      setPlayer2Wins((w) => w - 1);
    }
  };

  const incrementDraws = () => {
    if (totalGames < bestOf) {
      setDraws((d) => d + 1);
    }
  };

  const decrementDraws = () => {
    if (draws > 0) {
      setDraws((d) => d - 1);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report Match Result">
      <div className="space-y-6">
        <div className="text-center text-sm text-gray-600">
          Table {match.tableNumber} • Best of {bestOf}
        </div>

        {/* Player 1 */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <span className="font-medium">{player1?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => decrementWins(1)}
              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
              disabled={player1Wins === 0}
            >
              -
            </button>
            <span className="w-8 text-center text-2xl font-bold">{player1Wins}</span>
            <button
              onClick={() => incrementWins(1)}
              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
              disabled={player1Wins >= winsNeeded || totalGames >= bestOf}
            >
              +
            </button>
          </div>
        </div>

        {/* Draws */}
        <div className="flex items-center justify-center gap-4 py-2 border-y">
          <span className="text-gray-600">Draws:</span>
          <div className="flex items-center gap-2">
            <button
              onClick={decrementDraws}
              className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-sm"
              disabled={draws === 0}
            >
              -
            </button>
            <span className="w-6 text-center font-medium">{draws}</span>
            <button
              onClick={incrementDraws}
              className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-sm"
              disabled={totalGames >= bestOf}
            >
              +
            </button>
          </div>
        </div>

        {/* Player 2 */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <span className="font-medium">{player2?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => decrementWins(2)}
              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
              disabled={player2Wins === 0}
            >
              -
            </button>
            <span className="w-8 text-center text-2xl font-bold">{player2Wins}</span>
            <button
              onClick={() => incrementWins(2)}
              className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
              disabled={player2Wins >= winsNeeded || totalGames >= bestOf}
            >
              +
            </button>
          </div>
        </div>

        {/* Games played indicator */}
        <div className="text-center text-sm text-gray-500">
          Games: {totalGames} / {bestOf}
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!isValidResult()}
            className="flex-1"
          >
            Submit Result
          </Button>
        </div>
      </div>
    </Modal>
  );
}
