import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const ROAD_WIDTH = 120;
const BALL_SIZE = 20;

export default function App() {
  const [ballX, setBallX] = useState(0);
  const [road, setRoad] = useState<{ x: number, coin?: { x: number, collected: boolean } }[]>([]);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const roadOffset = useRef(0);
  const roadSegments = useRef<{ x: number, coin?: { x: number, collected: boolean } }[]>([]);
  const ballTargetX = useRef(0);
  const requestRef = useRef<number>(null);

  const init = () => {
    const initial = [];
    for (let i = 0; i < 25; i++) initial.push({ x: 0 });
    roadSegments.current = initial;
    setRoad([...initial]);
    setScore(0);
    setCoins(0);
    setGameOver(false);
    roadOffset.current = 0;
  };

  useEffect(() => {
    init();
    const update = () => {
      if (!gameOver) {
        setBallX(prev => prev + (ballTargetX.current - prev) * 0.2);
        
        roadOffset.current += 5;
        if (roadOffset.current >= 40) {
          roadOffset.current -= 40;
          const last = roadSegments.current[0];
          const nextX = Math.max(-120, Math.min(120, last.x + (Math.random() - 0.5) * 70));
          
          // Coin spawning logic
          const hasCoin = Math.random() > 0.8;
          const coinX = hasCoin ? (Math.random() - 0.5) * (ROAD_WIDTH - 20) : 0;
          
          roadSegments.current.unshift({ 
            x: nextX, 
            coin: hasCoin ? { x: coinX, collected: false } : undefined 
          });
          roadSegments.current.pop();
          setScore(s => s + 1);
        }

        const currentSegIndex = 12;
        const currentSeg = roadSegments.current[currentSegIndex]; 
        
        // Road collision
        if (currentSeg && Math.abs(ballTargetX.current - currentSeg.x) > ROAD_WIDTH / 2) {
          setGameOver(true);
        }

        // Coin collection
        if (currentSeg && currentSeg.coin && !currentSeg.coin.collected) {
          const coinWorldX = currentSeg.x + currentSeg.coin.x;
          if (Math.abs(ballTargetX.current - coinWorldX) < 20) {
            currentSeg.coin.collected = true;
            setCoins(c => c + 1);
            setScore(s => s + 10); // Bonus points for coins
          }
        }

        setRoad([...roadSegments.current]);
      }
      requestRef.current = requestAnimationFrame(update);
    };
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [gameOver]);

  return (
    <div 
      className="relative w-full h-screen bg-black overflow-hidden flex items-center justify-center cursor-crosshair touch-none"
      onMouseMove={(e) => { ballTargetX.current = e.clientX - window.innerWidth / 2; }}
      onTouchMove={(e) => { ballTargetX.current = e.touches[0].clientX - window.innerWidth / 2; }}
    >
      {/* Road */}
      <div className="absolute inset-0 flex flex-col items-center">
        {road.map((seg, i) => (
          <div 
            key={i}
            className="absolute bg-zinc-900 border-x border-zinc-800"
            style={{
              width: ROAD_WIDTH,
              height: 42,
              transform: `translate(${seg.x}px, ${i * 40 + roadOffset.current - 100}px)`,
            }}
          >
            {seg.coin && !seg.coin.collected && (
              <div 
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-yellow-400 rounded-full shadow-[0_0_10px_#facc15]"
                style={{ left: `calc(50% + ${seg.coin.x}px - 6px)` }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Point (Ball) */}
      <motion.div 
        className="absolute z-10 rounded-full bg-white shadow-[0_0_20px_white]"
        style={{
          width: BALL_SIZE,
          height: BALL_SIZE,
          left: `calc(50% + ${ballX - BALL_SIZE/2}px)`,
          top: '50%'
        }}
      />

      {/* HUD */}
      <div className="absolute top-10 flex flex-col items-center gap-2 select-none pointer-events-none">
        <div className="text-white font-mono text-4xl opacity-50">
          {score}
        </div>
        <div className="text-yellow-400 font-mono text-xl opacity-70 flex items-center gap-2">
          COINS: {coins}
        </div>
      </div>

      {/* Game Over */}
      <AnimatePresence>
        {gameOver && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute inset-0 z-20 bg-black/80 flex flex-col items-center justify-center"
          >
            <div className="text-white text-2xl font-mono mb-4">GAME OVER</div>
            <button 
              onClick={init}
              className="px-6 py-2 border border-white text-white font-mono hover:bg-white hover:text-black transition-colors"
            >
              RESTART
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
