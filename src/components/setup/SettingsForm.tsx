import { useState } from 'react';
import { Input, Select, Button } from '../common';
import type { TournamentSettings, BestOf } from '../../types';

interface SettingsFormProps {
  initialSettings?: Partial<TournamentSettings>;
  onSubmit: (settings: TournamentSettings) => void;
}

export function SettingsForm({ initialSettings, onSubmit }: SettingsFormProps) {
  const [name, setName] = useState(initialSettings?.name || '');
  const [numberOfRounds, setNumberOfRounds] = useState(initialSettings?.numberOfRounds || 3);
  const [numberOfPods, setNumberOfPods] = useState(initialSettings?.numberOfPods || 1);
  const [bestOf, setBestOf] = useState<BestOf>(initialSettings?.bestOf || 3);
  const [roundTimeLimitMinutes, setRoundTimeLimitMinutes] = useState(
    initialSettings?.roundTimeLimitMinutes || 50
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: name.trim() || 'Swiss Tournament',
      numberOfRounds,
      numberOfPods,
      bestOf,
      roundTimeLimitMinutes,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Tournament Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g., Friday Night Draft"
      />

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Number of Rounds"
          value={numberOfRounds}
          onChange={(e) => setNumberOfRounds(Number(e.target.value))}
          options={[
            { value: 2, label: '2 Rounds' },
            { value: 3, label: '3 Rounds' },
            { value: 4, label: '4 Rounds' },
            { value: 5, label: '5 Rounds' },
            { value: 6, label: '6 Rounds' },
          ]}
        />

        <Select
          label="Number of Pods"
          value={numberOfPods}
          onChange={(e) => setNumberOfPods(Number(e.target.value))}
          options={[
            { value: 1, label: '1 Pod' },
            { value: 2, label: '2 Pods' },
            { value: 3, label: '3 Pods' },
            { value: 4, label: '4 Pods' },
          ]}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Match Format"
          value={bestOf}
          onChange={(e) => setBestOf(Number(e.target.value) as BestOf)}
          options={[
            { value: 1, label: 'Best of 1' },
            { value: 3, label: 'Best of 3' },
            { value: 5, label: 'Best of 5' },
          ]}
        />

        <Select
          label="Round Time Limit"
          value={roundTimeLimitMinutes}
          onChange={(e) => setRoundTimeLimitMinutes(Number(e.target.value))}
          options={[
            { value: 25, label: '25 minutes' },
            { value: 30, label: '30 minutes' },
            { value: 40, label: '40 minutes' },
            { value: 50, label: '50 minutes' },
            { value: 60, label: '60 minutes' },
            { value: 75, label: '75 minutes' },
          ]}
        />
      </div>

      <Button type="submit" className="w-full">
        Continue to Players
      </Button>
    </form>
  );
}
