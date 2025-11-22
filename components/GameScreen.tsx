import React, { useState, useEffect } from 'react';
import { PlayerZone } from './PlayerZone';
import { Question, PlayerState } from '../types';
import { motion } from 'framer-motion';

interface GameScreenProps {
  questions: Question[];
  onFinish: (score1: number, score2: number) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ questions, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const [p1State, setP1State] = useState<PlayerState>({
    score: 0, selectedOption: null, isLocked: false, lastResult: null
  });
  
  const [p2State, setP2State] = useState<PlayerState>({
    score: 0, selectedOption: null, isLocked: false, lastResult: null
  });

  const [isTransitioning, setIsTransitioning] = useState(false);

  const currentQuestion = questions[currentIndex];

  const handleAnswer = (playerId: 'p1' | 'p2', answer: string) => {
    if (isTransitioning) return;

    const isCorrect = answer === currentQuestion.correctAnswer;
    
    if (playerId === 'p1') {
      setP1State(prev => ({ ...prev, selectedOption: answer }));
    } else {
      setP2State(prev => ({ ...prev, selectedOption: answer }));
    }

    if (isCorrect) {
      // Correct Answer Logic: Instant win for the round
      const winnerStateSetter = playerId === 'p1' ? setP1State : setP2State;
      const loserStateSetter = playerId === 'p1' ? setP2State : setP1State;

      winnerStateSetter(prev => ({ ...prev, score: prev.score + 1, lastResult: 'correct' }));
      // Show 'wrong' contextually for the loser maybe? Or just nothing? Let's show nothing for loser, they just didn't win.
      // Actually, providing visual feedback that the round is over is good.
      
      triggerNextRound();
    } else {
      // Wrong Answer Logic: Lock the player
      const stateSetter = playerId === 'p1' ? setP1State : setP2State;
      stateSetter(prev => ({ ...prev, isLocked: true, lastResult: 'wrong' }));
      
      // Check if both are locked (both wrong) -> Next round no points
      // Since state updates are async, we check the current state of the *other* player
      const otherPlayerLocked = playerId === 'p1' ? p2State.isLocked : p1State.isLocked;
      
      if (otherPlayerLocked) {
         // Delay slightly so they see they were wrong
         setTimeout(() => triggerNextRound(), 1000);
      }
    }
  };

  const triggerNextRound = () => {
    setIsTransitioning(true);
    
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(prev => prev + 1);
        // Reset Round State
        const resetState = (s: PlayerState) => ({ ...s, selectedOption: null, isLocked: false, lastResult: null });
        setP1State(prev => resetState(prev));
        setP2State(prev => resetState(prev));
        setIsTransitioning(false);
      } else {
        // Game Over
        onFinish(p1State.score + (p1State.lastResult === 'correct' ? 1 : 0), p2State.score + (p2State.lastResult === 'correct' ? 1 : 0));
      }
    }, 2000); // 2 second pause to see explanation/results
  };

  return (
    <div className="flex flex-col h-full w-full relative bg-slate-950">
        
      {/* Progress Bar (Middle Divider) */}
      <div className="absolute top-1/2 left-0 w-full h-2 bg-slate-800 z-30 -translate-y-1/2 flex items-center justify-center">
        <div 
          className="h-full bg-blue-500 transition-all duration-500 ease-out" 
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
        <div className="absolute bg-slate-900 px-3 py-1 rounded-full text-[10px] font-bold text-slate-400 border border-slate-700">
          Q{currentIndex + 1} / {questions.length}
        </div>
      </div>

      {/* Player 2 Area (Rotated Top) */}
      <div className="flex-1 border-b border-slate-800/50 relative overflow-hidden">
        <PlayerZone
            playerId="p2"
            isRotated={true}
            playerState={p2State}
            currentQuestion={currentQuestion}
            onAnswer={(ans) => handleAnswer('p2', ans)}
            opponentName="Player 1"
        />
      </div>

      {/* Player 1 Area (Normal Bottom) */}
      <div className="flex-1 border-t border-slate-800/50 relative overflow-hidden">
        <PlayerZone
            playerId="p1"
            isRotated={false}
            playerState={p1State}
            currentQuestion={currentQuestion}
            onAnswer={(ans) => handleAnswer('p1', ans)}
            opponentName="Player 2"
        />
      </div>
    </div>
  );
};