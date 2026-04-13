"use client";

import Link from "next/link";
import { Music, AlertCircle, Settings } from "lucide-react";
import { useAudioEngine } from "@/components/AudioEngine";

export default function Home() {
  const { songs, globalConfig } = useAudioEngine();

  const bgStyle = globalConfig?.mainBackgroundImage
    ? { backgroundImage: `linear-gradient(rgba(140,168,185,0.1), rgba(140,168,185,0.3)), url("${globalConfig.mainBackgroundImage}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { backgroundColor: '#8ca8b9' };

  return (
    <main 
      className="flex min-h-screen w-full flex-col items-center justify-start p-8 pt-12 md:pt-20 transition-all duration-1000 bg-bg-blue"
      style={bgStyle}
    >
      <div className="max-w-2xl w-full">
        {/* Logo - Regular flow element at the top */}
        {globalConfig?.logoImage && (
          <div className="mb-12 flex justify-center">
             <img 
              src={globalConfig.logoImage} 
              alt="System Logo" 
              className="h-[10vh] max-h-24 w-auto object-contain opacity-90" 
             />
          </div>
        )}

        {/* Description Box */}
        <div className="mb-12 bg-rose/85 backdrop-blur-md border border-navy p-8 text-center shadow-lg">
          <p className="text-2xl font-sans font-black text-navy leading-relaxed tracking-[0.05em] uppercase">
            Nu ko, dārgo pīrādziņ, šeit tev ir iespēja paklausīties mūsu dziesmas dažādos stiliņos. Sajūties kā skaņu režisors un samiksē mūsu dziesmas pa jaunam. Tev sanāks. Izvēlies dziesmu un aiziet. Tiekamies.
          </p>
        </div>

        <div className="grid gap-4">
          {songs.map((song) => (
            <Link
              key={song.id}
              href={`/mixer?song=${song.id}`}
              className="group flex items-center p-6 bg-rose/95 backdrop-blur-md border border-navy transition-all hover:bg-rose shadow-md active:scale-[0.99]"
            >
              <div className="w-20 h-20 bg-navy mr-6 shadow-sm overflow-hidden flex items-center justify-center shrink-0 border border-navy/20">
                {song.backgroundImage ? (
                  <img 
                    src={song.backgroundImage} 
                    alt="" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                  />
                ) : (
                  <Music className="text-rose" size={32} />
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-sans font-black text-navy transition-colors tracking-[0.2em] uppercase">
                  {song.title}
                </h2>
                <p className="text-sm text-navy/60 font-sans font-bold uppercase tracking-[0.2em] mt-1">
                  {song.artist}
                </p>
              </div>
              <div className="text-navy/40 font-light text-4xl font-sans group-hover:text-navy group-hover:translate-x-1 transition-all">
                →
              </div>
            </Link>
          ))}

          {songs.length === 0 && (
            <div className="flex flex-col items-center p-12 bg-rose/20 backdrop-blur-md border border-dashed border-navy/30 text-navy/40">
              <AlertCircle size={48} className="mb-4 opacity-20" />
              <h2 className="text-xl font-sans font-black uppercase tracking-widest mb-2">No Projects Detected</h2>
              <p className="text-center max-w-xs text-sm font-bold">
                Configure your studio environment in the Admin Panel.
              </p>
            </div>
          )}
        </div>

        <div className="mt-16 text-center">
          <Link 
            href="/admin" 
            className="inline-flex items-center gap-2 px-6 py-3 border border-navy text-navy hover:bg-navy hover:text-rose font-sans font-black tracking-[0.3em] uppercase text-[8px] transition-all"
          >
            <Settings size={12} />
            System Control
          </Link>
        </div>
      </div>
    </main>
  );
}
