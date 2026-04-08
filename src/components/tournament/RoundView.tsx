import { useState } from 'react';
import { Timer, Button, Card } from '../common';
import { MatchCard } from './MatchCard';
import { MatchResultModal } from './MatchResultModal';
import type { Round, Player, BestOf, MatchResult } from '../../types';

interface RoundViewProps {
  round: Round;
  players: Player[];
  bestOf: BestOf;
  roundTimeMinutes: number;
  totalRounds: number;
  onReportResult: (matchId: string, result: MatchResult) => void;
  onCompleteRound: () => void;
  onStartNextRound: () => void;
  isLastRound: boolean;
  onCompleteTournament: () => void;
}

export function RoundView({
  round,
  players,
  bestOf,
  roundTimeMinutes,
  totalRounds,
  onReportResult,
  onCompleteRound,
  onStartNextRound,
  isLastRound,
  onCompleteTournament,
}: RoundViewProps) {
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  const playersMap = new Map(players.map((p) => [p.id, p]));
  const selectedMatch = round.matches.find((m) => m.id === selectedMatchId);

  const allMatchesComplete = round.matches.every((m) => m.status === 'completed');
  const completedMatches = round.matches.filter((m) => m.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            Round {round.roundNumber} of {totalRounds}
          </h2>
          <p className="text-gray-600">
            {completedMatches} of {round.matches.length} matches complete
          </p>
        </div>
        <Timer initialMinutes={roundTimeMinutes} />
      </div>

      {/* Matches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {round.matches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            players={playersMap}
            onClick={() => setSelectedMatchId(match.id)}
          />
        ))}
      </div>

      {/* Round Actions */}
      {allMatchesComplete && round.status === 'active' && (
        <Card className="bg-green-50 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-green-800">All matches complete!</h3>
              <p className="text-sm text-green-600">
                {isLastRound
                  ? 'Ready to finalize the tournament.'
                  : 'Ready to proceed to the next round.'}
              </p>
            </div>
            {isLastRound ? (
              <Button onClick={onCompleteTournament}>
                Finish Tournament
              </Button>
            ) : (
              <Button onClick={() => { onCompleteRound(); onStartNextRound(); }}>
                Start Round {round.roundNumber + 1}
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Match Result Modal */}
      {selectedMatch && !selectedMatch.isBye && (
        <MatchResultModal
          match={selectedMatch}
          players={playersMap}
          bestOf={bestOf}
          isOpen={!!selectedMatchId}
          onClose={() => setSelectedMatchId(null)}
          onSubmit={(result) => {
            onReportResult(selectedMatch.id, result);
            setSelectedMatchId(null);
          }}
        />
      )}
    </div>
  );
}
