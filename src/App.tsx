import { useState } from 'react';
import MonopolyApp from './components/MonopolyApp';
import { FamilyWorldApp } from './world/FamilyWorldApp';

export function App() {
  const [screen, setScreen] = useState<'monopoly' | 'other_games'>('monopoly');

  if (screen === 'other_games') {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setScreen('monopoly')}
          className="fixed bottom-20 right-4 lg:bottom-5 lg:right-5 z-50 px-3.5 py-2 rounded-lg bg-[#163325] hover:bg-[#1f4734] text-[#f7f2e8] border border-[#c9a24b]/60 text-xs font-bold shadow-xl cursor-pointer whitespace-nowrap"
        >
          Karadeniz Monopoly 3D’ye Dön
        </button>
        <FamilyWorldApp />
      </div>
    );
  }

  return <MonopolyApp onExitToHub={() => setScreen('other_games')} />;
}

export default App;
