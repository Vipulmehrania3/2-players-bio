import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayerState, Question } from '../types';
import { CheckCircle, XCircle, Lock } from 'lucide-react';

interface PlayerZoneProps {
  playerId: 'p1' | 'p2';
  isRotated: boolean;
  playerState: PlayerState;
  currentQuestion: Question | null;
  onAnswer: (answer: string) => void;
  opponentName: string;
}

export const PlayerZone: React.FC<PlayerZoneProps> = ({
  playerId,
  isRotated,
  playerState,
  currentQuestion,
  onAnswer,
  opponentName
}) => {
  if (!currentQuestion) return null;

  const isLocked = playerState.isLocked;
  const hasAnswered = playerState.selectedOption !== null;
  
  // Determine feedback color
  let borderColor = "border-white/10";
  let bgColor = "bg-slate-900/50";
  
  if (playerState.lastResult === 'correct') {
    borderColor = "border-green-500";
    bgColor = "bg-green-900/20";
  } else if (playerState.lastResult === 'wrong') {
    borderColor = "border-red-500";
    bgColor = "bg-red-900/20";
  }

  return (
    <div className={`relative flex flex-col h-full w-full p-6 ${isRotated ? 'rotate-180' : ''} transition-colors duration-300`}>
      
      {/* Score & Name Badge */}
      <div className="flex justify-between items-center mb-4">
        <div className="flex flex-col">
          <span className="text-xs text-blue-300 uppercase tracking-widest font-bold">Player {playerId === 'p1' ? '1' : '2'}</span>
          <span className="text-3xl font-black text-white">{playerState.score}</span>
        </div>
        <div className="px-3 py-1 rounded-full bg-white/10 text-xs text-slate-400 border border-white/5">
          VS {opponentName}
        </div>
      </div>

      {/* Feedback Overlay (Success/Fail) */}
      <AnimatePresence>
        {playerState.lastResult && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
          >
             {playerState.lastResult === 'correct' ? (
               <CheckCircle className="w-24 h-24 text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]" />
             ) : (
               <XCircle className="w-24 h-24 text-red-400 drop-shadow-[0_0_15px_rgba(248,113,113,0.5)]" />
             )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question Area (Centered relative to player view) */}
      <div className="flex-grow flex items-center justify-center mb-4">
        <div className="text-center space-y-4 max-w-md">
          <h3 className="text-xl md:text-2xl font-bold text-blue-100 leading-tight drop-shadow-md">
            {currentQuestion.questionText}
          </h3>
          {isLocked && (
             <div className="flex items-center justify-center text-red-400 gap-2 animate-pulse">
               <Lock size={16} />
               <span className="text-sm font-semibold">LOCKED</span>
             </div>
          )}
        </div>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-2 gap-3">
        {currentQuestion.options.map((option, idx) => {
          const isSelected = playerState.selectedOption === option;
          const isDisabled = isLocked || hasAnswered;

          let optionStyle = "bg-slate-800/60 border-slate-700 text-slate-300 hover:bg-slate-700 hover:border-blue-500/50";
          
          if (isSelected) {
            if (playerState.lastResult === 'correct') optionStyle = "bg-green-600 border-green-400 text-white shadow-[0_0_20px_rgba(22,163,74,0.4)]";
            else if (playerState.lastResult === 'wrong') optionStyle = "bg-red-600 border-red-400 text-white";
            else optionStyle = "bg-blue-600 border-blue-400 text-white"; // Selected but waiting for server/logic
          }

          return (
            <button
              key={idx}
              onClick={() => !isDisabled && onAnswer(option)}
              disabled={isDisabled}
              className={`
                relative w-full py-4 px-2 rounded-xl border-2 text-sm md:text-base font-semibold transition-all duration-200 active:scale-95
                ${optionStyle}
                ${isDisabled && !isSelected ? 'opacity-50 grayscale cursor-not-allowed' : ''}
              `}
            >
               {option}
            </button>
          );
        })}
      </div>
    </div>
  );
};