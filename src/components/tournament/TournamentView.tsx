import { useState } from 'react';
import { Button } from '../common';
import { RoundView } from './RoundView';
import { StandingsTable } from '../standings/StandingsTable';
import { useTournamentStore } from '../../store';
import type { MatchResult } from '../../types';

interface TournamentViewProps {
  onTournamentComplete: () => void;
}

export function TournamentView({ onTournamentComplete }: TournamentViewProps) {
  const [showStandings, setShowStandings] = useState(false);

  const tournament = useTournamentStore((state) => state.tournament);
  const getCurrentRound = useTournamentStore((state) => state.getCurrentRound);
  const getStandings = useTournamentStore((state) => state.getStandings);
  const reportMatchResult = useTournamentStore((state) => state.reportMatchResult);
  const completeRound = useTournamentStore((state) => state.completeRound);
  const startRound = useTournamentStore((state) => state.startRound);
  const dropPlayer = useTournamentStore((state) => state.dropPlayer);
  const completeTournament = useTournamentStore((state) => state.completeTournament);

  if (!tournament) return null;

  const currentRound = getCurrentRound();
  const standings = getStandings();
  const isLastRound = tournament.currentRound >= tournament.settings.numberOfRounds;

  const handleReportResult = (matchId: string, result: MatchResult) => {
    reportMatchResult(matchId, result);
  };

  const handleCompleteTournament = () => {
    completeTournament();
    onTournamentComplete();
  };

  const activePlayers = tournament.players.filter((p) => !p.dropped);

  return (
    <div className="space-y-6">
      {/* Tournament Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{tournament.settings.name}</h1>
          <p className="text-gray-600">
            {activePlayers.length} active players • Best of {tournament.settings.bestOf}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={showStandings ? 'primary' : 'secondary'}
            onClick={() => setShowStandings(!showStandings)}
          >
            {showStandings ? 'Show Round' : 'View Standings'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      {showStandings ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Current Standings</h2>
            <div className="flex gap-2">
              <select
                className="px-3 py-1 border rounded text-sm"
                onChange={(e) => {
                  if (e.target.value) {
                    if (confirm(`Drop ${tournament.players.find(p => p.id === e.target.value)?.name}?`)) {
                      dropPlayer(e.target.value);
                    }
                    e.target.value = '';
                  }
                }}
                defaultValue=""
              >
                <option value="">Drop Player...</option>
                {activePlayers.map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <StandingsTable entries={standings} showTiebreakers />
        </div>
      ) : currentRound ? (
        <RoundView
          round={currentRound}
          players={tournament.players}
          bestOf={tournament.settings.bestOf}
          roundTimeMinutes={tournament.settings.roundTimeLimitMinutes}
          totalRounds={tournament.settings.numberOfRounds}
          onReportResult={handleReportResult}
          onCompleteRound={completeRound}
          onStartNextRound={startRound}
          isLastRound={isLastRound}
          onCompleteTournament={handleCompleteTournament}
        />
      ) : (
        <div className="text-center py-12 text-gray-500">
          No active round
        </div>
      )}
    </div>
  );
}
