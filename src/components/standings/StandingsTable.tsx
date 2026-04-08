import { Card } from '../common';
import { StandingsRow } from './StandingsRow';
import type { StandingsEntry } from '../../types';

interface StandingsTableProps {
  entries: StandingsEntry[];
  showTiebreakers?: boolean;
}

export function StandingsTable({ entries, showTiebreakers = false }: StandingsTableProps) {
  if (entries.length === 0) {
    return (
      <Card className="text-center text-gray-500 py-8">
        No standings available
      </Card>
    );
  }

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600 w-16">
                Rank
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">
                Player
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 w-24">
                Record
              </th>
              <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 w-20">
                Points
              </th>
              {showTiebreakers && (
                <>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 w-20">
                    <span title="Opponent Match Win Percentage">OMW%</span>
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 w-20">
                    <span title="Game Win Percentage">GW%</span>
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 w-20">
                    <span title="Opponent Game Win Percentage">OGW%</span>
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <StandingsRow
                key={entry.player.id}
                entry={entry}
                showTiebreakers={showTiebreakers}
              />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
