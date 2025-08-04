'use client';

import { useGameStore } from '@/presentation/stores/gameStore';
import StoryScreen from './screens/StoryScreen';
import DiceScreen from './screens/DiceScreen';
import ErrorBoundary from './ErrorBoundary';

export default function GameFlow() {
  const { currentScreen, error } = useGameStore();

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-4 bg-slate-900 text-white min-h-screen">
        <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="max-w-6xl mx-auto p-4 bg-slate-900 text-white min-h-screen">
        {currentScreen === 'story' && <StoryScreen />}
        {currentScreen === 'dice' && <DiceScreen />}
      </div>
    </ErrorBoundary>
  );
}