import { useState, useRef, useEffect } from 'react';
import { Input, Button, Card } from '../common';
import type { Player } from '../../types';

interface PlayerListProps {
  players: Player[];
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (playerId: string) => void;
}

export function PlayerList({ players, onAddPlayer, onRemovePlayer }: PlayerListProps) {
  const [newPlayerName, setNewPlayerName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlayerName.trim()) {
      onAddPlayer(newPlayerName.trim());
      setNewPlayerName('');
      inputRef.current?.focus();
    }
  };

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="space-y-4">
      <form onSubmit={handleAddPlayer} className="flex gap-2">
        <Input
          ref={inputRef}
          value={newPlayerName}
          onChange={(e) => setNewPlayerName(e.target.value)}
          placeholder="Enter player name"
          className="flex-1"
        />
        <Button type="submit" disabled={!newPlayerName.trim()}>
          Add
        </Button>
      </form>

      <div className="text-sm text-gray-600">
        {players.length} player{players.length !== 1 ? 's' : ''} registered
      </div>

      {players.length === 0 ? (
        <Card className="text-center text-gray-500 py-8">
          No players added yet. Add players above to get started.
        </Card>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {players.map((player, index) => (
            <Card key={player.id} padding="sm" className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-gray-400 text-sm w-6">{index + 1}.</span>
                <span className="font-medium">{player.name}</span>
              </div>
              <button
                onClick={() => onRemovePlayer(player.id)}
                className="text-red-500 hover:text-red-700 transition-colors p-1"
                title="Remove player"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
