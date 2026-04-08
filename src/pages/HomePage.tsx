import { useNavigate } from 'react-router-dom';
import { Button, Card } from '../components/common';
import { useTournamentStore } from '../store';

export function HomePage() {
  const navigate = useNavigate();
  const tournament = useTournamentStore((state) => state.tournament);
  const resetTournament = useTournamentStore((state) => state.resetTournament);

  const hasActiveTournament = tournament && tournament.status !== 'completed';

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Swiss Manager
          </h1>
          <p className="text-gray-600">
            Magic: The Gathering Tournament Manager
          </p>
        </div>

        <Card className="space-y-4">
          {hasActiveTournament ? (
            <>
              <div className="text-center py-4">
                <h2 className="font-semibold text-lg mb-1">
                  {tournament.settings.name}
                </h2>
                <p className="text-gray-600 text-sm">
                  {tournament.players.length} players •{' '}
                  {tournament.status === 'setup' ? 'Setting up' : `Round ${tournament.currentRound}`}
                </p>
              </div>

              <Button
                onClick={() => navigate('/tournament')}
                className="w-full"
              >
                Continue Tournament
              </Button>

              <Button
                variant="danger"
                onClick={() => {
                  if (confirm('Are you sure you want to cancel the current tournament?')) {
                    resetTournament();
                  }
                }}
                className="w-full"
              >
                Cancel Tournament
              </Button>
            </>
          ) : (
            <>
              <div className="text-center py-4">
                <p className="text-gray-600">
                  Create a new tournament to get started
                </p>
              </div>

              <Button
                onClick={() => navigate('/setup')}
                className="w-full"
                size="lg"
              >
                Create Tournament
              </Button>
            </>
          )}
        </Card>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Swiss format pairing with official MTG tiebreakers</p>
        </div>
      </div>
    </div>
  );
}
