/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Circle, RotateCcw, Trophy, User, Hash } from 'lucide-react';

type Player = 'X' | 'O' | null;

interface SquareProps {
  key?: React.Key;
  value: Player;
  onClick: () => void;
  isWinningSquare: boolean;
}

const Square = ({ value, onClick, isWinningSquare }: SquareProps) => (
  <motion.button
    whileHover={{ scale: value ? 1 : 0.98 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`relative h-24 w-24 sm:h-32 sm:w-32 rounded-2xl flex items-center justify-center text-4xl sm:text-5xl font-bold transition-colors duration-200
      ${!value ? 'bg-white/5 hover:bg-white/10 cursor-pointer' : 'bg-white/10 cursor-default'}
      ${isWinningSquare ? 'ring-4 ring-emerald-500/50 bg-emerald-500/20' : ''}
      border border-white/10 shadow-xl`}
  >
    <AnimatePresence mode="wait">
      {value === 'X' && (
        <motion.div
          key="X"
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0 }}
          className="text-indigo-400"
        >
          <X size={48} strokeWidth={3} />
        </motion.div>
      )}
      {value === 'O' && (
        <motion.div
          key="O"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="text-rose-400"
        >
          <Circle size={40} strokeWidth={3} />
        </motion.div>
      )}
    </AnimatePresence>
  </motion.button>
);

export default function App() {
  const [board, setBoard] = useState<Player[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<Player | 'Draw'>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [scores, setScores] = useState({ X: 0, O: 0 });

  const calculateWinner = (squares: Player[]) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: lines[i] };
      }
    }
    if (squares.every((square) => square !== null)) {
      return { winner: 'Draw' as const, line: null };
    }
    return null;
  };

  const handleClick = (i: number) => {
    if (winner || board[i]) return;

    const newBoard = [...board];
    newBoard[i] = isXNext ? 'X' : 'O';
    setBoard(newBoard);
    setIsXNext(!isXNext);

    const result = calculateWinner(newBoard);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      if (result.winner !== 'Draw') {
        setScores((prev) => ({
          ...prev,
          [result.winner as 'X' | 'O']: prev[result.winner as 'X' | 'O'] + 1,
        }));
      }
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setWinningLine(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center p-4 font-sans selection:bg-indigo-500/30">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h1 className="text-4xl sm:text-6xl font-black tracking-tighter mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-rose-400 bg-clip-text text-transparent">
          TIC TAC TOE
        </h1>
        <p className="text-white/40 font-medium tracking-widest text-xs uppercase">Modern Edition</p>
      </motion.div>

      {/* Scoreboard */}
      <div className="grid grid-cols-2 gap-4 mb-8 w-full max-w-md">
        <div className={`p-4 rounded-2xl border transition-all duration-300 ${isXNext && !winner ? 'bg-indigo-500/10 border-indigo-500/50 scale-105' : 'bg-white/5 border-white/10 opacity-50'}`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Player X</span>
            <User size={14} className="text-indigo-400" />
          </div>
          <div className="text-2xl font-black">{scores.X}</div>
        </div>
        <div className={`p-4 rounded-2xl border transition-all duration-300 ${!isXNext && !winner ? 'bg-rose-500/10 border-rose-500/50 scale-105' : 'bg-white/5 border-white/10 opacity-50'}`}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">Player O</span>
            <User size={14} className="text-rose-400" />
          </div>
          <div className="text-2xl font-black">{scores.O}</div>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 to-rose-500/20 rounded-[2.5rem] blur-2xl opacity-50 group-hover:opacity-75 transition duration-1000"></div>
        <div className="relative grid grid-cols-3 gap-3 sm:gap-4 p-4 bg-white/5 backdrop-blur-xl rounded-[2rem] border border-white/10 shadow-2xl">
          {board.map((square, i) => (
            <Square
              key={i}
              value={square}
              onClick={() => handleClick(i)}
              isWinningSquare={winningLine?.includes(i) ?? false}
            />
          ))}
        </div>
      </div>

      {/* Status & Controls */}
      <div className="mt-12 flex flex-col items-center gap-6 w-full max-w-md">
        <AnimatePresence mode="wait">
          {winner ? (
            <motion.div
              key="winner"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-3 px-6 py-3 bg-white/10 rounded-full border border-white/20"
            >
              <Trophy className={winner === 'X' ? 'text-indigo-400' : winner === 'O' ? 'text-rose-400' : 'text-amber-400'} size={20} />
              <span className="font-bold tracking-tight">
                {winner === 'Draw' ? "It's a Draw!" : `Player ${winner} Wins!`}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="turn"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-white/60"
            >
              <Hash size={16} />
              <span className="text-sm font-medium uppercase tracking-widest">
                {isXNext ? "X's Turn" : "O's Turn"}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={resetGame}
          className="flex items-center gap-2 px-8 py-4 bg-white text-black rounded-2xl font-bold hover:bg-indigo-50 transition-colors shadow-lg"
        >
          <RotateCcw size={18} />
          New Game
        </motion.button>
      </div>
    </div>
  );
}
