import { useState, useEffect } from "react";

const HomeInfo = ({ currentStage, welcomeStarted, welcomeDismissing }) => {
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (currentStage === 1 && welcomeStarted) {
      setShowWelcome(true);
    }
  }, [currentStage, welcomeStarted]);

  // Only render stage 1 futuristic welcome card if the user has not swiped yet
  if (currentStage === 1 && showWelcome) {
    return (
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
    );
  }

  return null;
};

export default HomeInfo;
