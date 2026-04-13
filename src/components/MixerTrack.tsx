"use client";

import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Style, STYLES, StyleConfig } from "./AudioEngine";

interface MixerTrackProps {
  trackName: string;
  currentStyle: Style;
  availableStyles: Partial<Record<Style, StyleConfig>>;
  isMuted: boolean;
  onStyleChange: (style: Style) => void;
  onToggleMute: () => void;
}

const MixerTrack: React.FC<MixerTrackProps> = ({
  trackName,
  currentStyle,
  availableStyles,
  isMuted,
  onStyleChange,
  onToggleMute,
}) => {
  const displayNames: Record<string, string> = {
    Vocals: "Aišpurs",
    Drums: "Bungas",
    Guitar: "Ģitāras",
  };

  const displayName = displayNames[trackName] || trackName;

  return (
    <div className="flex flex-col gap-4 p-4 bg-rose/80 backdrop-blur-md rounded-none border border-navy shadow-lg h-full min-w-[160px]">
      {/* Track Selector Buttons (Styles) - Now at the top */}
      <div className="flex flex-col gap-2">
        {STYLES.map((style) => {
          const config = availableStyles[style];
          const isAvailable = !!config;
          const isActive = currentStyle === style;
          
          return (
            <button
              key={style}
              disabled={!isAvailable}
              onClick={() => onStyleChange(style)}
              className={`h-12 px-3 flex items-center justify-center rounded-none font-sans font-black text-sm transition-all active:scale-95 border uppercase tracking-tighter ${
                !isAvailable
                  ? "opacity-10 cursor-not-allowed bg-transparent border-dashed border-navy/30 text-navy/40"
                  : isActive
                    ? "bg-navy text-rose border-navy shadow-[2px_2px_0px_0px_rgba(44,61,91,0.3)]"
                    : "bg-transparent text-navy border-navy/40 hover:border-navy hover:bg-navy/5"
              }`}
            >
              {isAvailable ? config.label : style}
            </button>
          );
        })}
      </div>

      {/* Info & Mute Section - Now at the bottom */}
      <div className="mt-auto flex flex-col gap-3 items-center pt-4 border-t border-navy/10">
        <h3 className="text-sm font-sans font-black text-navy uppercase tracking-[0.2em] text-center">
          {displayName}
        </h3>
        
        <button
          onClick={onToggleMute}
          className={`p-3.5 rounded-none border transition-all active:scale-90 shadow-md ${
            isMuted 
              ? "bg-navy text-rose border-navy" 
              : "bg-rose text-navy border-navy hover:bg-rose/90"
          }`}
          aria-label={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>
    </div>
  );
};

export default MixerTrack;
