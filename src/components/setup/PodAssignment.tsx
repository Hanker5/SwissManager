import { Card } from '../common';
import type { Player } from '../../types';
import { getPodPlayers } from '../../utils/pairing';

interface PodAssignmentProps {
  players: Player[];
  numberOfPods: number;
}

export function PodAssignment({ players, numberOfPods }: PodAssignmentProps) {
  const pods = Array.from({ length: numberOfPods }, (_, i) => i + 1);

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Players have been randomly assigned to {numberOfPods} draft pod{numberOfPods !== 1 ? 's' : ''}.
      </p>

      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(numberOfPods, 2)}, 1fr)` }}>
        {pods.map((podNumber) => {
          const podPlayers = getPodPlayers(players, podNumber);

          return (
            <Card key={podNumber} className="min-w-0">
              <h3 className="font-semibold text-lg mb-3 text-blue-600">
                Pod {podNumber}
              </h3>
              <div className="space-y-1">
                {podPlayers.map((player, index) => (
                  <div
                    key={player.id}
                    className="flex items-center gap-2 text-sm py-1 px-2 bg-gray-50 rounded"
                  >
                    <span className="text-gray-400 w-4">{index + 1}.</span>
                    <span>{player.name}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {podPlayers.length} player{podPlayers.length !== 1 ? 's' : ''}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
