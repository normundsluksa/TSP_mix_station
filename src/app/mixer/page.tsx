"use client";

import React, { useEffect, Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Play, Pause, RotateCcw, SkipBack, SkipForward, ArrowLeft, Music } from "lucide-react";
import { useAudioEngine, TrackName } from "@/components/AudioEngine";
import MixerTrack from "@/components/MixerTrack";
import Link from "next/link";

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

const PaperShip = ({ isPlaying, className }: { isPlaying: boolean; className?: string }) => (
  <div className={`relative ${className} transition-all duration-300`}>
    <svg viewBox="0 0 100 100" className="w-full h-full" strokeLinejoin="round" strokeLinecap="round">
      {/* Geometric Paper Ship redesigned based on ship2.jpg asset */}
      
      {/* Hull: Wide stable trapezoid with a flat base */}
      <path 
        d="M 18 88 L 82 88 L 100 65 L 0 65 Z" 
        fill="var(--color-rose)" 
        stroke="currentColor" 
        strokeWidth="2.5" 
      />
      
      {/* Side Flaps: Large triangular flaps angled upwards */}
      <path 
        d="M 0 65 L 28 65 L 14 42 Z" 
        fill="var(--color-rose)" 
        stroke="currentColor" 
        strokeWidth="2.5" 
      />
      <path 
        d="M 100 65 L 72 65 L 86 42 Z" 
        fill="var(--color-rose)" 
        stroke="currentColor" 
        strokeWidth="2.5" 
      />
      
      {/* Central Sail: Prominent triangle divided by a vertical fold line */}
      <path 
        d="M 50 12 L 28 65 L 50 65 Z" 
        fill="var(--color-rose)" 
        stroke="currentColor" 
        strokeWidth="2.5" 
      />
      <path 
        d="M 50 12 L 72 65 L 50 65 Z" 
        fill="var(--color-rose)" 
        stroke="currentColor" 
        strokeWidth="2.5" 
      />
      
      {/* Vertical Fold Detail */}
      <line x1="50" y1="12" x2="50" y2="65" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />

      {/* Control Icon inside Central Sail area */}
      <g transform="translate(50, 46) scale(1.2)">
        {isPlaying ? (
          <g transform="translate(-5, -6)">
            <rect x="0" y="0" width="3.5" height="12" fill="currentColor" />
            <rect x="6.5" y="0" width="3.5" height="12" fill="currentColor" />
          </g>
        ) : (
          <path 
            d="M -3, -6 L 8, 0 L -3, 6 Z" 
            fill="currentColor" 
          />
        )}
      </g>
    </svg>
  </div>
);

const MixerContent = () => {
  const searchParams = useSearchParams();
  const songId = searchParams.get("song");
  const {
    isPlaying,
    isLoaded,
    globalConfig,
    activeSongData,
    trackStates,
    masterVolume,
    currentTime,
    duration,
    play,
    pause,
    seek,
    loadSong,
    setTrackStyle,
    toggleMute,
    setMasterVolume,
  } = useAudioEngine();

  useEffect(() => {
    if (songId) {
      loadSong(songId);
    }
  }, [songId, loadSong]);

  const activeTracks = useMemo(() => {
    return activeSongData ? (Object.keys(activeSongData.tracks) as TrackName[]) : [];
  }, [activeSongData]);

  if (!isLoaded || !activeSongData) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-6 text-navy bg-bg-blue">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-navy/10 rounded-none"></div>
          <div className="absolute inset-0 border-4 border-navy rounded-none border-t-transparent animate-spin"></div>
        </div>
        <p className="text-xl font-sans font-black uppercase tracking-[0.3em] animate-pulse">
          Syncing Stems
        </p>
      </div>
    );
  }

  const bgStyle = activeSongData.backgroundImage 
    ? { backgroundImage: `linear-gradient(rgba(140,168,185,0.1), rgba(140,168,185,0.2)), url("${activeSongData.backgroundImage}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { backgroundColor: '#8ca8b9' };

  return (
    <div 
      className="flex flex-col h-screen text-navy overflow-hidden select-none transition-all duration-1000 bg-bg-blue"
      style={bgStyle}
    >
      {/* Top Controls Overlay */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start pointer-events-none z-20">
        <div className="flex flex-col gap-4 pointer-events-auto">
           {globalConfig?.logoImage && (
             <img 
               src={globalConfig.logoImage} 
               alt="Logo" 
               className="h-8 w-auto object-contain opacity-80" 
             />
           )}
           <Link 
            href="/" 
            className="flex items-center gap-3 px-6 py-4 bg-navy text-rose hover:bg-navy/90 transition-all active:scale-95 shadow-xl border border-navy"
          >
            <ArrowLeft size={20} strokeWidth={3} />
            <span className="font-sans font-black uppercase tracking-[0.2em] text-[10px]">Atgriezties</span>
          </Link>
        </div>
      </div>

      {/* Mixer Horizontal Layout */}
      <main className="flex-1 overflow-x-auto overflow-y-hidden px-6 pb-24 flex flex-col justify-center">
        {/* Song Info */}
        <div className="text-center mb-8">
          <div className="inline-block bg-rose/85 backdrop-blur-md px-10 py-5 border border-navy shadow-lg">
            <h1 className="text-4xl font-sans font-black text-navy tracking-[0.2em] uppercase">
              {activeSongData.title}
            </h1>
            <p className="text-navy/50 font-sans font-black uppercase tracking-[0.3em] text-[10px] mt-2 border-t border-navy/10 pt-2">
              {activeSongData.artist}
            </p>
          </div>
        </div>

        <div className="flex gap-5 h-[50%] min-h-[300px] items-stretch py-2 mx-auto">
          {/* Instruction Callout - Idea Cloud Style */}
          <div className="relative flex items-center justify-center min-w-[260px] mr-4 select-none">
            <svg viewBox="0 0 260 200" className="absolute inset-0 w-full h-full drop-shadow-xl overflow-visible">
              <defs>
                <path id="cloud-shape" d="
                  M 30,100 
                  L 60,40 
                  L 130,30 
                  L 200,40 
                  L 230,100 
                  L 200,160 
                  L 130,170 
                  L 60,160 
                  Z
                " />
              </defs>
              {/* Layered Cloud for transparency effect */}
              <path d="M 30,100 L 60,40 L 130,30 L 200,40 L 230,100 L 200,160 L 130,170 L 60,160 Z" 
                fill="#dab9a9" fillOpacity="0.4" stroke="#2c3d5b" strokeWidth="1.5" />
              <path d="M 50,100 L 80,60 L 130,50 L 180,60 L 210,100 L 180,140 L 130,150 L 80,140 Z" 
                fill="#dab9a9" fillOpacity="0.3" />
              
              {/* Pointy tail toward the tracks */}
              <path d="M 230,100 L 260,100 L 220,115 Z" fill="#dab9a9" fillOpacity="0.4" stroke="#2c3d5b" strokeWidth="1.5" />
            </svg>
            
            <div className="relative z-10 px-4 text-center max-w-[190px]">
              <p className="font-sans font-black uppercase tracking-widest text-[11px] leading-tight text-navy whitespace-normal">
                Izvēlies dažādus žanrus katram no instrumentiem un saņem muzikālu pārsteigumu, hehe. Tiekamies!
              </p>
            </div>
          </div>

          {activeTracks.map((track) => (
            <MixerTrack
              key={track}
              trackName={track}
              currentStyle={trackStates[track]?.style || "Original"}
              availableStyles={activeSongData.tracks[track] || {}}
              isMuted={trackStates[track]?.isMuted || false}
              onStyleChange={(style) => setTrackStyle(track, style)}
              onToggleMute={() => toggleMute(track)}
            />
          ))}

          {/* Master Fader Column */}
          <div className="flex flex-col gap-4 p-5 bg-navy text-rose shadow-xl h-full min-w-[100px] items-center ml-4 border border-navy">
             <h3 className="text-[10px] font-sans font-black uppercase tracking-[0.2em] text-rose/60">Skaļums</h3>
             <div className="flex-1 w-full flex items-center justify-center relative my-4">
               {/* Fader Slot Background */}
               <div className="absolute top-0 bottom-0 w-1 bg-rose/10 border-x border-rose/5"></div>
               
               <input
                 type="range"
                 min="-60"
                 max="6"
                 step="1"
                 value={masterVolume}
                 onChange={(e) => setMasterVolume(Number(e.target.value))}
                 className="master-fader absolute cursor-pointer"
                 style={{ 
                    width: '240px', // Fader length
                    transform: 'rotate(-90deg)',
                    WebkitAppearance: 'none',
                    background: 'transparent'
                 }}
               />
             </div>
             <div className="bg-rose text-navy px-3 py-1 font-sans font-black text-[10px] border border-navy/20 uppercase tracking-widest">
                {masterVolume} dB
             </div>
          </div>

          {activeTracks.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center bg-rose/20 border border-dashed border-navy/30 min-w-[400px]">
               <Music size={64} className="mb-4 text-navy/20" />
               <p className="text-xl font-sans font-black text-navy/30 uppercase tracking-[0.2em]">No Stem Data</p>
            </div>
          )}
        </div>
      </main>

      {/* Transport & Seek Bar (Floating Pod) */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-3xl bg-rose/85 backdrop-blur-md border border-navy shadow-2xl z-30 px-8 py-2">
        <div className="flex items-center gap-10">
          
          {/* Play/Pause Group */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => seek(currentTime - 10)}
              className="p-1 text-navy/40 hover:text-navy active:scale-90 transition-all"
              aria-label="Back 10"
            >
              <SkipBack size={20} fill="currentColor" />
            </button>

            <button
              onClick={isPlaying ? pause : play}
              className="transition-all active:scale-95 relative flex items-center justify-center group"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              <PaperShip 
                isPlaying={isPlaying} 
                className="w-16 h-16 text-navy drop-shadow-lg group-hover:scale-105" 
              />
            </button>

            <button
              onClick={() => seek(currentTime + 10)}
              className="p-1 text-navy/40 hover:text-navy active:scale-90 transition-all"
              aria-label="Forward 10"
            >
              <SkipForward size={20} fill="currentColor" />
            </button>
          </div>

          {/* Progress & Time Group */}
          <div className="flex-1 flex flex-col gap-1 justify-center">
            <div className="relative h-1.5 group">
              <input
                type="range"
                min="0"
                max={duration || 100}
                step="0.1"
                value={currentTime}
                onChange={(e) => seek(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="absolute inset-0 bg-navy/10">
                <div 
                  className="h-full bg-navy transition-all duration-100 ease-linear"
                  style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                ></div>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-sans font-black tracking-widest text-navy uppercase">{formatTime(currentTime)}</span>
              <span className="text-[10px] font-sans font-black tracking-widest text-navy/30 uppercase">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Secondary Controls */}
          <div className="flex items-center gap-4">
             <button 
              onClick={() => seek(0)} 
              className="p-2 border border-navy/20 text-navy hover:bg-navy hover:text-rose active:scale-95 transition-all"
              title="Restart"
             >
               <RotateCcw size={14} />
             </button>
             
             <div className="bg-navy text-rose px-4 py-1.5 border border-navy flex items-center gap-2">
                <div className={`w-1.5 h-1.5 ${isPlaying ? 'bg-rose animate-pulse' : 'bg-rose/20'}`}></div>
                <span className="font-sans font-black uppercase tracking-[0.3em] text-[8px]">{isPlaying ? 'On Air' : 'Ready'}</span>
             </div>
          </div>
        </div>
      </div>
      
      {/* Global CSS for studio fader */}
      <style jsx global>{`
        input[type="range"].master-fader {
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
        }

        /* Thumb - The Studio Fader Handle - Spans the width of the tab */
        input[type="range"].master-fader::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: 100px; /* Width across the tab after rotation */
          width: 20px;  /* Thickness of the fader handle */
          background: #dab9a9;
          border: 2px solid #2c3d5b;
          cursor: pointer;
          box-shadow: 0 0 15px rgba(0,0,0,0.5);
          /* Studio indicator line */
          background-image: linear-gradient(to right, transparent 48%, #2c3d5b 48%, #2c3d5b 52%, transparent 52%);
        }

        input[type="range"].master-fader::-moz-range-thumb {
          height: 100px;
          width: 20px;
          background: #dab9a9;
          border: 2px solid #2c3d5b;
          cursor: pointer;
          border-radius: 0;
          background-image: linear-gradient(to right, transparent 48%, #2c3d5b 48%, #2c3d5b 52%, transparent 52%);
        }

        input[type="range"].master-fader::-webkit-slider-runnable-track {
          width: 100%;
          height: 20px;
          cursor: pointer;
          background: transparent;
        }
      `}</style>
    </div>
  );
};

export default function MixerPage() {
  return (
    <Suspense fallback={<div className="bg-bg-blue h-screen text-navy flex items-center justify-center font-sans font-black uppercase tracking-widest">Loading Mixer...</div>}>
      <MixerContent />
    </Suspense>
  );
}
