import React, { useState } from 'react';
import { StartScreen } from './components/StartScreen';
import { GameScreen } from './components/GameScreen';
import { generateQuestions } from './services/geminiService';
import { Question } from './types';
import { Trophy, RotateCcw, Home } from 'lucide-react';

function App() {
  const [gameState, setGameState] = useState<'start' | 'game' | 'result'>('start');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [scores, setScores] = useState({ p1: 0, p2: 0 });

  const startGame = async (count: number) => {
    setLoading(true);
    const qs = await generateQuestions(count);
    setQuestions(qs);
    setLoading(false);
    setGameState('game');
  };

  const finishGame = (p1: number, p2: number) => {
    setScores({ p1, p2 });
    setGameState('result');
  };

  const resetGame = () => {
    setGameState('start');
    setScores({ p1: 0, p2: 0 });
    setQuestions([]);
  };

  // Result Screen Component Inline for simplicity in App structure, or extracted
  const ResultView = () => {
    const p1Wins = scores.p1 > scores.p2;
    const p2Wins = scores.p2 > scores.p1;
    const draw = scores.p1 === scores.p2;

    return (
        <div className="flex flex-col h-full w-full items-center justify-center bg-slate-950 relative overflow-hidden">
           {/* Confetti/Effects Background would go here */}
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-950 to-slate-950 pointer-events-none" />
           
           {/* Top Half (Player 2 View) */}
           <div className="w-full flex-1 flex flex-col items-center justify-center rotate-180 border-b border-white/10 p-8">
             <h2 className="text-blue-300 font-bold tracking-widest mb-4">PLAYER 2</h2>
             {p2Wins && <Trophy size={64} className="text-yellow-400 mb-4 animate-bounce" />}
             <div className="text-6xl font-black text-white mb-2">{scores.p2}</div>
             <div className={`text-xl font-bold ${p2Wins ? 'text-green-400' : 'text-slate-500'}`}>
                {p2Wins ? 'WINNER' : draw ? 'DRAW' : 'DEFEAT'}
             </div>
           </div>

           {/* Bottom Half (Player 1 View) */}
           <div className="w-full flex-1 flex flex-col items-center justify-center border-t border-white/10 p-8">
             <h2 className="text-blue-300 font-bold tracking-widest mb-4">PLAYER 1</h2>
             {p1Wins && <Trophy size={64} className="text-yellow-400 mb-4 animate-bounce" />}
             <div className="text-6xl font-black text-white mb-2">{scores.p1}</div>
             <div className={`text-xl font-bold ${p1Wins ? 'text-green-400' : 'text-slate-500'}`}>
                {p1Wins ? 'WINNER' : draw ? 'DRAW' : 'DEFEAT'}
             </div>
             
             <div className="mt-8 flex gap-4">
                <button onClick={resetGame} className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold transition-colors">
                    <Home size={20} /> Home
                </button>
             </div>
           </div>
        </div>
    );
  };

  return (
    <div className="h-[100dvh] w-full bg-slate-950 text-white antialiased font-sans">
      {gameState === 'start' && <StartScreen onStart={startGame} isLoading={loading} />}
      {gameState === 'game' && <GameScreen questions={questions} onFinish={finishGame} />}
      {gameState === 'result' && <ResultView />}
    </div>
  );
}

export default App;