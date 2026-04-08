import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common';
import { TournamentView } from '../components/tournament';
import { useTournamentStore } from '../store';

export function TournamentPage() {
  const navigate = useNavigate();
  const tournament = useTournamentStore((state) => state.tournament);

  // Redirect if no tournament
  useEffect(() => {
    if (!tournament) {
      navigate('/');
    }
  }, [tournament, navigate]);

  if (!tournament) {
    return null;
  }

  // If still in setup, redirect to setup page
  if (tournament.status === 'setup' || tournament.status === 'drafting') {
    navigate('/setup');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/')}>
            ← Home
          </Button>
          <h1 className="font-semibold">{tournament.settings.name}</h1>
          <div className="w-20" /> {/* Spacer for centering */}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <TournamentView onTournamentComplete={() => navigate('/standings')} />
      </main>
    </div>
  );
}
