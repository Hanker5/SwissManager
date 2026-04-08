import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '../components/common';
import { StandingsTable } from '../components/standings';
import { useTournamentStore } from '../store';

export function StandingsPage() {
  const navigate = useNavigate();
  const tournament = useTournamentStore((state) => state.tournament);
  const getStandings = useTournamentStore((state) => state.getStandings);
  const resetTournament = useTournamentStore((state) => state.resetTournament);

  // Redirect if no tournament
  useEffect(() => {
    if (!tournament) {
      navigate('/');
    }
  }, [tournament, navigate]);

  if (!tournament) {
    return null;
  }

  const standings = getStandings();
  const winner = standings[0]?.player;

  const handleNewTournament = () => {
    resetTournament();
    navigate('/setup');
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Tournament Complete!</h1>
          <p className="text-gray-600">{tournament.settings.name}</p>
        </div>

        {/* Winner Card */}
        {winner && (
          <Card className="text-center mb-8 bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300">
            <div className="py-4">
              <div className="text-6xl mb-2">🏆</div>
              <h2 className="text-2xl font-bold text-yellow-700">
                {winner.name}
              </h2>
              <p className="text-yellow-600">Tournament Champion</p>
              <p className="text-sm text-gray-600 mt-2">
                Record: {winner.matchWins}-{winner.matchLosses}-{winner.matchDraws}
              </p>
            </div>
          </Card>
        )}

        {/* Final Standings */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Final Standings</h2>
          <StandingsTable entries={standings} showTiebreakers />
        </div>

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <Button variant="secondary" onClick={() => navigate('/')}>
            Home
          </Button>
          <Button onClick={handleNewTournament}>
            New Tournament
          </Button>
        </div>
      </div>
    </div>
  );
}
