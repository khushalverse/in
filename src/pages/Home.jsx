import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";

import sakura from "../assets/sakura.mp3";
import { HomeInfo } from "../components";
import { soundoff, soundon } from "../assets/icons";
import { Bird, Island, Plane, Sky } from "../models";
import { floatingCards as initialFloatingCards } from "../constants";

const Home = () => {
  const audioRef = useRef(new Audio(sakura));
  audioRef.current.volume = 0.4;
  audioRef.current.loop = true;

  const [currentStage, setCurrentStage] = useState(1);
  const [isRotating, setIsRotating] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);

  // Global Cute Blue Preloader & Welcome Animation State
  const { progress } = useProgress();
  const [isLoading, setIsLoading] = useState(true);
  const [preloaderExit, setPreloaderExit] = useState(false);
  const [welcomeActive, setWelcomeActive] = useState(true);
  const [welcomeStarted, setWelcomeStarted] = useState(false);
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const [welcomeDismissing, setWelcomeDismissing] = useState(false);

  // Silky Smooth Progress Interpolation (catch up to Drei progress seamlessly)
  const [smoothProgress, setSmoothProgress] = useState(0);

  useEffect(() => {
    let frameId;
    const update = () => {
      setSmoothProgress((prev) => {
        const diff = progress - prev;
        // Snap to 100% when extremely close to avoid infinite decimal transitions
        if (progress === 100 && diff < 0.2) {
          return 100;
        }
        // Lerp step: catch up 6% of the remaining distance per frame for ultra-fluid progress
        return prev + diff * 0.06;
      });
      frameId = requestAnimationFrame(update);
    };
    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [progress]);

  useEffect(() => {
    if (smoothProgress >= 99.9) {
      // 1. Hold the loader at 100% for a short, satisfying beat
      const finishTimer = setTimeout(() => {
        setPreloaderExit(true); // Triggers the slide-up/fade exit animation
      }, 400);

      // 2. Unmount the loader after 800ms fade-out completes, triggering the welcome banner
      const removeTimer = setTimeout(() => {
        setIsLoading(false);
        setWelcomeStarted(true); // Starts the interactive welcome plate lifecycle
      }, 1200);

      return () => {
        clearTimeout(finishTimer);
        clearTimeout(removeTimer);
      };
    }
  }, [smoothProgress]);

  useEffect(() => {
    // 3. Detect when the user starts swiping/dragging to trigger welcome dismissal
    if (isRotating && welcomeStarted && !welcomeDismissed && !welcomeDismissing) {
      setWelcomeDismissing(true); // Commits the dismissal state immediately
    }
  }, [isRotating, welcomeStarted, welcomeDismissed, welcomeDismissing]);

  useEffect(() => {
    // 4. Run the 800ms slide-out timer to completion, unaffected by subsequent swiping/releases
    if (welcomeDismissing) {
      const dismissTimer = setTimeout(() => {
        setWelcomeDismissed(true);
        setWelcomeActive(false); // Reveals the 3D project cards smoothly in the scene!
      }, 800);

      return () => clearTimeout(dismissTimer);
    }
  }, [welcomeDismissing]);

  // Visual Coordinates Editor State
  const [cards, setCards] = useState(initialFloatingCards);
  const [selectedCardId, setSelectedCardId] = useState(initialFloatingCards[0].id);
  const showDevTool = false; // Toggle to true to display the 3D Position Editor overlay!

  const selectedCard = cards.find(c => c.id === selectedCardId) || cards[0];

  const handlePositionChange = (axis, value) => {
    setCards(prevCards => prevCards.map(c => {
      if (c.id === selectedCardId) {
        if (axis === 'scale') {
          return { ...c, scale: parseFloat(value) };
        }
        const newPos = [...c.position];
        if (axis === 'x') newPos[0] = parseFloat(value);
        if (axis === 'y') newPos[1] = parseFloat(value);
        if (axis === 'z') newPos[2] = parseFloat(value);
        return { ...c, position: newPos };
      }
      return c;
    }));
  };

  const handleCardPositionChange = (id, newPosition) => {
    setCards(prevCards => prevCards.map(c => {
      if (c.id === id) {
        return { ...c, position: newPosition };
      }
      return c;
    }));
  };

  useEffect(() => {
    if (isPlayingMusic) {
      audioRef.current.play();
    }

    return () => {
      audioRef.current.pause();
    };
  }, [isPlayingMusic]);

  const adjustBiplaneForScreenSize = () => {
    let screenScale, screenPosition;

    // If screen width is less than 768px, adjust the scale and position
    if (window.innerWidth < 768) {
      screenScale = [1.5, 1.5, 1.5];
      screenPosition = [0, -1.5, 0];
    } else {
      screenScale = [3, 3, 3];
      screenPosition = [0, -4, -4];
    }

    return [screenScale, screenPosition];
  };

  const adjustIslandForScreenSize = () => {
    let screenScale, screenPosition;

    if (window.innerWidth < 500) {
      // Mobiles: Zoomed out more so the 3D island and its glass cards fit beautifully
      screenScale = [0.72, 0.72, 0.72];
      screenPosition = [0, -6.5, -43.4];
    } else if (window.innerWidth < 1024) {
      // Tablets: Zoomed out a little bit
      screenScale = [0.82, 0.82, 0.82];
      screenPosition = [0, -6.5, -43.4];
    } else {
      // Desktops: Original full size
      screenScale = [1, 1, 1];
      screenPosition = [0, -6.5, -43.4];
    }

    return [screenScale, screenPosition];
  };

  const [biplaneScale, biplanePosition] = adjustBiplaneForScreenSize();
  const [islandScale, islandPosition] = adjustIslandForScreenSize();

  return (
    <section className='w-full h-screen relative overflow-hidden'>
      {/* Futuristic Glowing Glassmorphic Welcome Plate (Global Landing Card with z-50 overlay) */}
      {welcomeStarted && welcomeActive && (
        <div className='absolute top-28 left-0 right-0 z-50 flex items-center justify-center pointer-events-none'>
          <div className="pointer-events-auto">
            <div className={`futuristic-glass-plate ${welcomeDismissing ? "welcome-exit" : "welcome-enter"} mx-5`}>
              <div className="flex justify-center mb-3">
                <span className="text-[10px] md:text-[11px] bg-cyan-500/20 text-[#00c6ff] border border-cyan-400/30 px-3.5 py-1 rounded-full font-bold uppercase tracking-widest shadow-[0_0_12px_rgba(0,198,255,0.25)]">
                  🛸 Main System Active
                </span>
              </div>
              <h1 className='text-2xl md:text-3xl font-extrabold font-poppins tracking-wide leading-snug text-white'>
                Hi, I'm <span className="bg-gradient-to-r from-[#00c6ff] to-[#0072ff] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(0,198,255,0.4)]">Khushal</span> 👋
              </h1>
              <p className='mt-3 text-sm md:text-base font-medium text-slate-200 tracking-wide'>
                A Vibe Coder From Abohar Pb 💻✨
              </p>
              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400 font-sans tracking-wide">
                <span>💫 swipe or drag to explore the universe</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <Canvas
        className={`w-full h-screen bg-transparent ${
          isRotating ? "cursor-grabbing" : "cursor-grab"
        }`}
        camera={{ near: 0.1, far: 1000 }}
      >
        <Suspense fallback={null}>
          <directionalLight position={[1, 1, 1]} intensity={0.8} />
          <ambientLight intensity={0.22} />
          <pointLight position={[10, 5, 10]} intensity={0.8} />
          <spotLight
            position={[0, 50, 10]}
            angle={0.15}
            penumbra={1}
            intensity={0.6}
          />
          <hemisphereLight
            skyColor='#132247'
            groundColor='#000000'
            intensity={0.35}
          />

          <Bird />
          <Sky isRotating={isRotating} />
          <Island
            isRotating={isRotating}
            setIsRotating={setIsRotating}
            setCurrentStage={setCurrentStage}
            position={islandPosition}
            rotation={[0.1, 4.7077, 0]}
            scale={islandScale}
            floatingCards={welcomeActive ? [] : cards}
          />
          <Plane
            isRotating={isRotating}
            position={biplanePosition}
            rotation={[0, 20.1, 0]}
            scale={biplaneScale}
          />
        </Suspense>
      </Canvas>

      {/* 🛠️ Interactive 3D Card Position Editor Overlay Panel */}
      {showDevTool && (
        <div className="fixed top-4 left-4 z-50 p-5 rounded-3xl border border-white/50 shadow-2xl backdrop-blur-lg bg-white/70 flex flex-col gap-4 max-w-sm w-[350px] transition-all duration-300 font-sans">
          <div className="flex items-center justify-between border-b border-black/10 pb-2">
            <h2 className="font-bold text-base m-0 flex items-center gap-1.5 text-slate-800">🛠️ Position Editor</h2>
            <span className="text-[10px] bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-sans">Dev Tool</span>
          </div>
          
          {/* Card Selector */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-sans">Select Card to Adjust</label>
            <select 
              value={selectedCardId} 
              onChange={(e) => setSelectedCardId(e.target.value)}
              className="w-full bg-white/90 border border-slate-200 rounded-xl p-2.5 font-semibold text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-pink-400 font-sans"
            >
              {cards.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          {/* Sliders */}
          <div className="flex flex-col gap-3.5">
            {/* Axis X */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-bold text-slate-700 font-sans">
                <span>X Axis (Left ◄ ► Right)</span>
                <span className="font-mono bg-pink-100/80 px-2 py-0.5 rounded text-pink-700 font-bold">{selectedCard.position[0].toFixed(1)}</span>
              </div>
              <input 
                type="range" 
                min="-45" 
                max="45" 
                step="0.5" 
                value={selectedCard.position[0]} 
                onChange={(e) => handlePositionChange('x', e.target.value)}
                className="w-full h-1.5 bg-slate-200/80 rounded-lg appearance-none cursor-pointer accent-pink-500"
              />
            </div>

            {/* Axis Y */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-bold text-slate-700 font-sans">
                <span>Y Axis (Height ▲ ▼)</span>
                <span className="font-mono bg-pink-100/80 px-2 py-0.5 rounded text-pink-700 font-bold">{selectedCard.position[1].toFixed(1)}</span>
              </div>
              <input 
                type="range" 
                min="-10" 
                max="25" 
                step="0.5" 
                value={selectedCard.position[1]} 
                onChange={(e) => handlePositionChange('y', e.target.value)}
                className="w-full h-1.5 bg-slate-200/80 rounded-lg appearance-none cursor-pointer accent-pink-500"
              />
            </div>

            {/* Axis Z */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-bold text-slate-700 font-sans">
                <span>Z Axis (Back ◄ ► Front)</span>
                <span className="font-mono bg-pink-100/80 px-2 py-0.5 rounded text-pink-700 font-bold">{selectedCard.position[2].toFixed(1)}</span>
              </div>
              <input 
                type="range" 
                min="-45" 
                max="45" 
                step="0.5" 
                value={selectedCard.position[2]} 
                onChange={(e) => handlePositionChange('z', e.target.value)}
                className="w-full h-1.5 bg-slate-200/80 rounded-lg appearance-none cursor-pointer accent-pink-500"
              />
            </div>

            {/* Size Scale Slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-bold text-slate-700 font-sans">
                <span>Card Size (Scale)</span>
                <span className="font-mono bg-pink-100/80 px-2 py-0.5 rounded text-pink-700 font-bold">{(selectedCard.scale || 1.0).toFixed(2)}x</span>
              </div>
              <input 
                type="range" 
                min="0.5" 
                max="3.0" 
                step="0.05" 
                value={selectedCard.scale || 1.0} 
                onChange={(e) => handlePositionChange('scale', e.target.value)}
                className="w-full h-1.5 bg-slate-200/80 rounded-lg appearance-none cursor-pointer accent-pink-500"
              />
            </div>
          </div>

          {/* Copy Configuration Code */}
          <div className="flex flex-col gap-1.5 mt-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-sans">Current Card Config</label>
            <input 
              type="text"
              readOnly 
              value={`position: [${selectedCard.position[0].toFixed(1)}, ${selectedCard.position[1].toFixed(1)}, ${selectedCard.position[2].toFixed(1)}], scale: ${(selectedCard.scale || 1.0).toFixed(2)}`}
              onClick={(e) => e.target.select()}
              className="w-full bg-white/50 border border-slate-200 rounded-xl p-2.5 font-mono text-xs text-slate-600 text-center cursor-pointer focus:outline-none"
            />
            <button
              onClick={() => {
                const configText = `export const floatingCards = [\n` + cards.map(c => `  {\n    id: "${c.id}",\n    title: "${c.title}",\n    description: "${c.description}",\n    link: "${c.link}",\n    color: "${c.color}",\n    pillColor: "${c.pillColor}",\n    position: [${c.position[0].toFixed(1)}, ${c.position[1].toFixed(1)}, ${c.position[2].toFixed(1)}],\n    scale: ${(c.scale || 1.0).toFixed(2)},\n  }`).join(',\n') + `\n];`;
                navigator.clipboard.writeText(configText);
                alert("Copied all 7 card layouts (positions + scales) to clipboard! Send this code to me and I will save it!");
              }}
              className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold py-3 px-4 rounded-xl text-xs transition duration-200 shadow-lg mt-1 tracking-wider uppercase font-sans"
            >
              📋 Copy Layouts Code
            </button>
          </div>
        </div>
      )}

      <div className='absolute bottom-2 left-2'>
        <img
          src={!isPlayingMusic ? soundoff : soundon}
          alt='jukebox'
          onClick={() => setIsPlayingMusic(!isPlayingMusic)}
          className='w-10 h-10 cursor-pointer object-contain'
        />
      </div>

      {/* 🚀 Premium Spylt-Inspired Global Preloader Overlay in Cute Blue Gradients */}
      {isLoading && (
        <div className={`cute-blue-preloader ${preloaderExit ? "preloader-exit" : ""}`}>
          {/* Background glows */}
          <div className="preloader-glow-1"></div>
          <div className="preloader-glow-2"></div>
          
          {/* Dynamic SVG Stroke-Drawing Title */}
          <svg viewBox="0 0 700 120" className="spylt-logo-svg">
            <text
              x="50%"
              y="60%"
              textAnchor="middle"
              dominantBaseline="middle"
              className={`spylt-text-draw ${smoothProgress >= 99.9 ? "spylt-text-loaded" : ""}`}
              style={{
                strokeDashoffset: 1000 - (1000 * smoothProgress) / 100,
              }}
            >
              KHUSHALVERSE
            </text>
          </svg>
          
          {/* Horizontal Spylt-style Progress Line & Percentage */}
          <div className="spylt-progress-container">
            <div className="spylt-progress-bar-track">
              <div 
                className="spylt-progress-bar-fill" 
                style={{ width: `${smoothProgress}%` }}
              ></div>
            </div>
            
            <div className="spylt-percentage-text">
              {Math.round(smoothProgress)} %
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Home;
