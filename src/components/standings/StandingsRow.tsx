import { formatPercentage } from '../../utils/helpers';
import type { StandingsEntry } from '../../types';

interface StandingsRowProps {
  entry: StandingsEntry;
  showTiebreakers?: boolean;
}

export function StandingsRow({ entry, showTiebreakers = false }: StandingsRowProps) {
  const { rank, player, stats, record } = entry;

  return (
    <tr
      className={`
        border-b last:border-b-0 hover:bg-gray-50 transition-colors
        ${player.dropped ? 'bg-red-50 text-gray-400' : ''}
      `}
    >
      <td className="px-4 py-3 text-sm">
        <span className={rank <= 3 ? 'font-bold' : ''}>{rank}</span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={`font-medium ${player.dropped ? 'line-through' : ''}`}>
            {player.name}
          </span>
          {player.dropped && (
            <span className="text-xs px-1.5 py-0.5 bg-red-100 text-red-600 rounded">
              Dropped
            </span>
          )}
          {player.hasBye && (
            <span className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded">
              Bye
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 text-center font-mono text-sm">
        {record}
      </td>
      <td className="px-4 py-3 text-center font-bold">
        {stats.matchPoints}
      </td>
      {showTiebreakers && (
        <>
          <td className="px-4 py-3 text-center text-sm text-gray-600">
            {formatPercentage(stats.opponentMatchWinPercentage)}
          </td>
          <td className="px-4 py-3 text-center text-sm text-gray-600">
            {formatPercentage(stats.gameWinPercentage)}
          </td>
          <td className="px-4 py-3 text-center text-sm text-gray-600">
            {formatPercentage(stats.opponentGameWinPercentage)}
          </td>
        </>
      )}
    </tr>
  );
}
