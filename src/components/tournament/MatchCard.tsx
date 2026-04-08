import { Card } from '../common';
import type { Match, Player } from '../../types';

interface MatchCardProps {
  match: Match;
  players: Map<string, Player>;
  onClick?: () => void;
}

export function MatchCard({ match, players, onClick }: MatchCardProps) {
  const player1 = players.get(match.player1Id);
  const player2 = match.player2Id ? players.get(match.player2Id) : null;

  const isComplete = match.status === 'completed';
  const isBye = match.isBye;

  const getPlayerStyle = (isWinner: boolean, isLoser: boolean) => {
    if (isWinner) return 'text-green-700 font-semibold';
    if (isLoser) return 'text-gray-400';
    return '';
  };

  const player1Won = match.winner === 'player1';
  const player2Won = match.winner === 'player2';

  return (
    <Card
      className={`
        ${!isBye && !isComplete ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}
        ${isComplete ? 'bg-gray-50' : ''}
      `}
      onClick={!isBye && !isComplete ? onClick : undefined}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-500">Table {match.tableNumber}</span>
        {isComplete && (
          <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
            Complete
          </span>
        )}
        {isBye && (
          <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
            Bye
          </span>
        )}
      </div>

      <div className="space-y-2">
        {/* Player 1 */}
        <div className="flex items-center justify-between">
          <span className={getPlayerStyle(player1Won, player2Won)}>
            {player1?.name || 'Unknown'}
            {player1?.dropped && <span className="text-red-500 ml-1">(dropped)</span>}
          </span>
          <span className={`font-mono text-lg ${player1Won ? 'text-green-700 font-bold' : ''}`}>
            {match.player1Wins}
          </span>
        </div>

        {/* Divider with VS or Draws */}
        <div className="flex items-center justify-center text-gray-400 text-sm">
          {match.draws > 0 ? (
            <span>Draws: {match.draws}</span>
          ) : (
            <span>vs</span>
          )}
        </div>

        {/* Player 2 or BYE */}
        <div className="flex items-center justify-between">
          {isBye ? (
            <>
              <span className="text-gray-400 italic">BYE</span>
              <span className="font-mono text-lg text-gray-400">-</span>
            </>
          ) : (
            <>
              <span className={getPlayerStyle(player2Won, player1Won)}>
                {player2?.name || 'Unknown'}
                {player2?.dropped && <span className="text-red-500 ml-1">(dropped)</span>}
              </span>
              <span className={`font-mono text-lg ${player2Won ? 'text-green-700 font-bold' : ''}`}>
                {match.player2Wins}
              </span>
            </>
          )}
        </div>
      </div>

      {!isComplete && !isBye && (
        <div className="mt-3 text-center text-sm text-blue-600">
          Click to report result
        </div>
      )}
    </Card>
  );
}
