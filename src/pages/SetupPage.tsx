import { useNavigate } from 'react-router-dom';
import { TournamentSetup } from '../components/setup';

export function SetupPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">
          New Tournament
        </h1>
        <TournamentSetup onComplete={() => navigate('/tournament')} />
      </div>
    </div>
  );
}
