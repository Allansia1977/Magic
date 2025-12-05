import React, { useState, useEffect, useCallback } from 'react';
import { Stage, GridCell } from './types';
import { TEXTS, GRID_COLS } from './constants';
import { generateMagicGrid } from './utils/magicLogic';
import { Button } from './components/Button';
import { MysticalBackground } from './components/MysticalBackground';
import { Sparkles, ArrowRight, RefreshCcw } from 'lucide-react';

const App: React.FC = () => {
  const [stage, setStage] = useState<Stage>(Stage.COVER);
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [magicGrid, setMagicGrid] = useState<GridCell[]>([]);
  const [revealed, setRevealed] = useState(false);
  
  // Shuffling animation state
  const [isShuffling, setIsShuffling] = useState(false);
  const [finalGrid, setFinalGrid] = useState<GridCell[]>([]);
  
  // Random hint offset between 1 and 3.
  // 1 dot = -1, 2 dots = -2, 3 dots = -3
  const [hintOffset, setHintOffset] = useState<number>(() => Math.floor(Math.random() * 3) + 1);

  // Generate numbers 1-99 for selection
  const selectionNumbers = Array.from({ length: 99 }, (_, i) => i + 1);

  const handleStart = () => {
    setStage(Stage.SELECTION);
  };

  const handleNumberSelect = (num: number) => {
    setSelectedNumber(num);
    setStage(Stage.CONFIRMATION);
  };

  const handleConfirmNext = () => {
    if (selectedNumber !== null) {
      // Generate the final magic grid with the solution
      const targetGrid = generateMagicGrid(selectedNumber, hintOffset);
      setFinalGrid(targetGrid);
      
      // Start the shuffling animation
      setIsShuffling(true);
      setStage(Stage.MAGIC_REVEAL);
    }
  };

  // Shuffling Animation Effect
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval>;
    let timeoutId: ReturnType<typeof setTimeout>;

    if (stage === Stage.MAGIC_REVEAL && isShuffling) {
      // Rapidly update the grid with random numbers to create a shuffling effect
      intervalId = setInterval(() => {
        // Generate a purely random grid for visual noise (no hint logic needed here)
        // Optimization: Use stable IDs based on index to prevents full DOM reconstruction on every tick
        const randomGrid = Array.from({ length: 99 }, (_, i) => i + 1)
          .sort(() => Math.random() - 0.5)
          .map((val, idx) => ({
             value: val,
             isChosen: false,
             id: `shuffle-${idx}` // Stable key for better performance
          }));
        setMagicGrid(randomGrid);
      }, 50);

      // Stop shuffling after 2 seconds and show the final grid
      timeoutId = setTimeout(() => {
        clearInterval(intervalId);
        setMagicGrid(finalGrid);
        setIsShuffling(false);
      }, 2000);
    }

    return () => {
      clearInterval(intervalId);
      clearTimeout(timeoutId);
    };
  }, [stage, isShuffling, finalGrid]);

  // Sound Effect Function
  const playRevealSound = useCallback(() => {
    try {
      // Cross-browser support
      const AudioContextCtor = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextCtor) return;
      
      const ctx = new AudioContextCtor();
      const now = ctx.currentTime;
      
      // Magical chord shimmer (C Major 9: C5, E5, G5, B5, D6, E6)
      const frequencies = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51];
      
      frequencies.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        
        // Slight detune for chorus/shimmer effect
        osc.detune.setValueAtTime(Math.random() * 10 - 5, now);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        // Staggered entrance for arpeggio effect
        const startTime = now + (i * 0.05);
        const duration = 2.5;
        
        osc.start(startTime);
        
        // Envelope: Attack -> Decay
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.15, startTime + 0.1); // Attack
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration); // Long tail decay
        
        osc.stop(startTime + duration);
      });

      // Cleanup context after sound finishes to prevent hitting browser limits (usually 6 contexts)
      setTimeout(() => {
        if (ctx.state !== 'closed') {
          ctx.close();
        }
      }, 3500);

    } catch (e) {
      console.error("Failed to play magic sound", e);
    }
  }, []);

  const handleMagicTap = (cell: GridCell) => {
    // The magician (user) taps the number. 
    // If it's the correct number, reveal it.
    if (cell.value === selectedNumber) {
      playRevealSound();
      setRevealed(true);
    }
  };

  const resetApp = () => {
    setStage(Stage.COVER);
    setSelectedNumber(null);
    setRevealed(false);
    setMagicGrid([]);
    setIsShuffling(false);
    // Randomize the offset again for the next trick
    setHintOffset(Math.floor(Math.random() * 3) + 1);
  };

  return (
    <div className="min-h-screen relative text-zinc-100 flex flex-col items-center overflow-hidden">
      <MysticalBackground />

      <main className="z-10 w-full max-w-4xl px-4 py-8 flex-grow flex flex-col items-center justify-center min-h-[100dvh]">
        
        {/* --- STAGE 1: COVER --- */}
        {stage === Stage.COVER && (
          <div className="text-center space-y-12 animate-fade-in-up">
            <div className="space-y-4">
              <Sparkles className="w-16 h-16 text-amber-500 mx-auto animate-pulse" />
              <h1 className="text-5xl md:text-7xl font-magic font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-700 filter drop-shadow-[0_5px_5px_rgba(0,0,0,0.5)]">
                Eric & Allan
              </h1>
              <h2 className="text-3xl md:text-5xl font-magic text-zinc-400 tracking-[0.2em]">
                BLACK MAGIC
              </h2>
            </div>
            
            <Button onClick={handleStart} className="text-xl px-12 py-4">
              ENTER THE VOID
            </Button>
            
            <p className="text-amber-700 text-3xl font-magic mt-8 tracking-widest font-bold filter drop-shadow-lg">
              Prepare your mind{'.'.repeat(hintOffset)}
            </p>
          </div>
        )}

        {/* --- STAGE 2: SELECTION --- */}
        {stage === Stage.SELECTION && (
          <div className="w-full flex flex-col items-center space-y-6 animate-fade-in">
            <div className="text-center space-y-2 bg-black/40 p-6 rounded-xl backdrop-blur-md border border-zinc-800/50 sticky top-0 z-20 w-full max-w-3xl shadow-2xl">
              <div className="flex justify-center space-x-6 text-xl md:text-2xl font-light text-amber-100/90 leading-tight">
                 <span className="text-2xl md:text-3xl font-bold text-amber-500">{TEXTS.en.chooseNumber}</span>
                 <span className="text-zinc-500">|</span>
                 <span className="text-2xl md:text-3xl font-bold">{TEXTS.zh.chooseNumber}</span>
              </div>
              <div className="flex justify-center space-x-6 text-lg md:text-xl text-zinc-400 leading-tight mt-2">
                 <span className="text-lg md:text-xl">{TEXTS.th.chooseNumber}</span>
                 <span className="text-zinc-600">|</span>
                 <span className="text-lg md:text-xl">{TEXTS.vi.chooseNumber}</span>
              </div>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-9 gap-3 md:gap-4 p-4 pb-20 overflow-y-auto max-h-[80vh] w-full max-w-3xl no-scrollbar">
              {selectionNumbers.map((num) => (
                <button
                  key={num}
                  onClick={() => handleNumberSelect(num)}
                  className="aspect-square rounded-full border border-zinc-700 bg-zinc-900/50 hover:bg-amber-900/30 hover:border-amber-500/50 hover:scale-110 hover:shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all duration-200 flex items-center justify-center text-lg md:text-xl font-bold font-magic text-zinc-300"
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* --- STAGE 3: CONFIRMATION --- */}
        {stage === Stage.CONFIRMATION && selectedNumber && (
          <div className="text-center space-y-12 animate-fade-in flex flex-col items-center">
            <div className="w-48 h-48 rounded-full border-4 border-amber-600/30 bg-black shadow-[0_0_50px_rgba(217,119,6,0.2)] flex items-center justify-center relative">
               <span className="font-magic text-8xl text-amber-500 drop-shadow-lg">
                 {selectedNumber}
               </span>
               <div className="absolute inset-0 rounded-full border border-amber-500/10 animate-ping opacity-20"></div>
            </div>

            <div className="space-y-6 bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800 max-w-2xl w-full">
              <div className="grid grid-cols-1 gap-4 text-center">
                <p className="text-3xl text-zinc-200">{TEXTS.en.youPicked} <span className="text-amber-500 font-bold">{selectedNumber}</span></p>
                <p className="text-2xl text-zinc-400">{TEXTS.zh.youPicked} <span className="text-amber-500 font-bold">{selectedNumber}</span></p>
                <p className="text-xl text-zinc-500">{TEXTS.th.youPicked} <span className="text-amber-500 font-bold">{selectedNumber}</span></p>
                <p className="text-xl text-zinc-500">{TEXTS.vi.youPicked} <span className="text-amber-500 font-bold">{selectedNumber}</span></p>
              </div>
            </div>

            <Button onClick={handleConfirmNext} className="flex items-center space-x-2 text-xl px-10 py-4">
              <span>{TEXTS.en.next}</span>
              <ArrowRight className="w-6 h-6" />
            </Button>
          </div>
        )}

        {/* --- STAGE 4: REVEAL --- */}
        {stage === Stage.MAGIC_REVEAL && (
          <div className="w-full h-full flex flex-col items-center relative">
            {/* Header Instructions */}
            <div className={`text-center space-y-4 mb-6 bg-black/60 p-6 rounded-xl backdrop-blur-sm border border-zinc-800 w-full max-w-4xl z-20 transition-opacity duration-500 ${revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
              <p className="text-amber-100 text-3xl font-medium">{TEXTS.en.holdHand}</p>
              <div className="flex justify-center flex-wrap gap-x-6 gap-y-2 text-xl text-zinc-400 leading-relaxed">
                <span>{TEXTS.zh.holdHand}</span>
                <span className="text-zinc-600 hidden sm:inline">•</span>
                <span>{TEXTS.th.holdHand}</span>
                <span className="text-zinc-600 hidden sm:inline">•</span>
                <span>{TEXTS.vi.holdHand}</span>
              </div>
            </div>

            {/* The Grid */}
            <div 
              className={`grid gap-2 p-2 w-full max-w-[600px] select-none transition-all duration-500 ${revealed ? 'opacity-10 blur-sm scale-90' : 'opacity-100'} ${isShuffling ? 'animate-pulse pointer-events-none opacity-80' : ''}`}
              style={{ 
                gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))` 
              }}
            >
              {magicGrid.map((cell) => (
                <button
                  key={cell.id}
                  onClick={() => handleMagicTap(cell)}
                  disabled={revealed || isShuffling}
                  className={`aspect-square rounded-full flex items-center justify-center text-sm sm:text-base font-bold transition-all duration-300 ${
                    isShuffling 
                      ? 'bg-zinc-800 text-amber-500/50 scale-90' 
                      : 'bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800 hover:text-amber-500 hover:border-amber-500/30'
                  } border border-zinc-800/50`}
                >
                  {cell.value}
                </button>
              ))}
            </div>

            {/* Full Screen Reveal Overlay */}
            {revealed && (
              <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md animate-zoom-in">
                <div className="relative">
                  {/* Glowing Effect Background */}
                  <div className="absolute inset-0 bg-amber-500/20 blur-[100px] rounded-full animate-pulse"></div>
                  
                  {/* The Number */}
                  <div className="relative text-[12rem] md:text-[15rem] font-magic font-bold text-transparent bg-clip-text bg-gradient-to-b from-amber-100 to-amber-600 drop-shadow-[0_0_30px_rgba(245,158,11,0.5)] leading-none select-none">
                    {selectedNumber}
                  </div>
                </div>

                {/* The "This is your number" Text */}
                <div className="mt-12 space-y-4 text-center animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                   <p className="text-2xl md:text-3xl font-medium text-amber-100">{TEXTS.en.thisIsYourNumber}</p>
                   <p className="text-2xl md:text-3xl font-medium text-amber-100">{TEXTS.zh.thisIsYourNumber}</p>
                   <p className="text-2xl md:text-3xl font-medium text-amber-100">{TEXTS.th.thisIsYourNumber}</p>
                   <p className="text-2xl md:text-3xl font-medium text-amber-100">{TEXTS.vi.thisIsYourNumber}</p>
                </div>

                <div className="mt-16 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                   <Button onClick={resetApp} variant="secondary" className="flex items-center space-x-2">
                     <RefreshCcw className="w-4 h-4" />
                     <span>Play Again</span>
                   </Button>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Global CSS animation utility classes */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes zoomIn {
          from { opacity: 0; transform: scale(0.5); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
        .animate-zoom-in {
          animation: zoomIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default App;