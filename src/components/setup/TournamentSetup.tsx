import { useState } from 'react';
import { Card, Button } from '../common';
import { SettingsForm } from './SettingsForm';
import { PlayerList } from './PlayerList';
import { PodAssignment } from './PodAssignment';
import { useTournamentStore } from '../../store';
import type { TournamentSettings } from '../../types';

type SetupStep = 'settings' | 'players' | 'pods' | 'confirm';

interface TournamentSetupProps {
  onComplete: () => void;
}

export function TournamentSetup({ onComplete }: TournamentSetupProps) {
  const [step, setStep] = useState<SetupStep>('settings');
  const tournament = useTournamentStore((state) => state.tournament);
  const createTournament = useTournamentStore((state) => state.createTournament);
  const addPlayer = useTournamentStore((state) => state.addPlayer);
  const removePlayer = useTournamentStore((state) => state.removePlayer);
  const assignPlayerPods = useTournamentStore((state) => state.assignPlayerPods);
  const startTournament = useTournamentStore((state) => state.startTournament);

  const handleSettingsSubmit = (settings: TournamentSettings) => {
    createTournament(settings);
    setStep('players');
  };

  const handlePlayersComplete = () => {
    if (!tournament || tournament.players.length < 2) return;

    if (tournament.settings.numberOfPods > 1) {
      assignPlayerPods();
      setStep('pods');
    } else {
      setStep('confirm');
    }
  };

  const handlePodsComplete = () => {
    setStep('confirm');
  };

  const handleStartTournament = () => {
    startTournament();
    onComplete();
  };

  const steps: { key: SetupStep; label: string }[] = [
    { key: 'settings', label: 'Settings' },
    { key: 'players', label: 'Players' },
    ...(tournament?.settings.numberOfPods && tournament.settings.numberOfPods > 1
      ? [{ key: 'pods' as const, label: 'Pods' }]
      : []),
    { key: 'confirm', label: 'Confirm' },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === step);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        {steps.map((s, index) => (
          <div key={s.key} className="flex items-center">
            <div
              className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                ${index <= currentStepIndex
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-500'
                }
              `}
            >
              {index + 1}
            </div>
            <span
              className={`ml-2 text-sm ${
                index <= currentStepIndex ? 'text-gray-900' : 'text-gray-400'
              }`}
            >
              {s.label}
            </span>
            {index < steps.length - 1 && (
              <div
                className={`w-12 h-0.5 mx-2 ${
                  index < currentStepIndex ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <Card>
        {step === 'settings' && (
          <>
            <h2 className="text-xl font-semibold mb-4">Tournament Settings</h2>
            <SettingsForm
              initialSettings={tournament?.settings}
              onSubmit={handleSettingsSubmit}
            />
          </>
        )}

        {step === 'players' && tournament && (
          <>
            <h2 className="text-xl font-semibold mb-4">Add Players</h2>
            <PlayerList
              players={tournament.players}
              onAddPlayer={addPlayer}
              onRemovePlayer={removePlayer}
            />
            <div className="flex gap-2 mt-4">
              <Button variant="secondary" onClick={() => setStep('settings')}>
                Back
              </Button>
              <Button
                onClick={handlePlayersComplete}
                disabled={tournament.players.length < 2}
                className="flex-1"
              >
                {tournament.settings.numberOfPods > 1 ? 'Assign Pods' : 'Review & Start'}
              </Button>
            </div>
            {tournament.players.length < 2 && (
              <p className="text-sm text-amber-600 mt-2">
                Add at least 2 players to continue
              </p>
            )}
          </>
        )}

        {step === 'pods' && tournament && (
          <>
            <h2 className="text-xl font-semibold mb-4">Pod Assignments</h2>
            <PodAssignment
              players={tournament.players}
              numberOfPods={tournament.settings.numberOfPods}
            />
            <div className="flex gap-2 mt-4">
              <Button variant="secondary" onClick={() => setStep('players')}>
                Back
              </Button>
              <Button onClick={handlePodsComplete} className="flex-1">
                Review & Start
              </Button>
            </div>
          </>
        )}

        {step === 'confirm' && tournament && (
          <>
            <h2 className="text-xl font-semibold mb-4">Ready to Start</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Tournament</span>
                <span className="font-medium">{tournament.settings.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Players</span>
                <span className="font-medium">{tournament.players.length}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Rounds</span>
                <span className="font-medium">{tournament.settings.numberOfRounds}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Format</span>
                <span className="font-medium">Best of {tournament.settings.bestOf}</span>
              </div>
              <div className="flex justify-between py-2 border-b">
                <span className="text-gray-600">Round Time</span>
                <span className="font-medium">{tournament.settings.roundTimeLimitMinutes} minutes</span>
              </div>
              {tournament.settings.numberOfPods > 1 && (
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">Draft Pods</span>
                  <span className="font-medium">{tournament.settings.numberOfPods}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  setStep(tournament.settings.numberOfPods > 1 ? 'pods' : 'players')
                }
              >
                Back
              </Button>
              <Button onClick={handleStartTournament} className="flex-1">
                Start Tournament
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
