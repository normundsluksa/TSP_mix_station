"use client";

import React, { useState, useEffect } from "react";
import { useAudioEngine, TRACKS, STYLES, SongData, Style, TrackName, GlobalConfig } from "@/components/AudioEngine";
import { ArrowLeft, RefreshCw, Save, Upload, Trash2, ChevronDown, ChevronUp, Image as ImageIcon, Music, Settings as SettingsIcon } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const { songs, globalConfig, refreshSongs } = useAudioEngine();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [editingSongs, setEditingSongs] = useState<Record<string, SongData>>({});
  const [editingGlobal, setEditingGlobal] = useState<GlobalConfig>({});
  const [expandedSong, setExpandedSong] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEditingSongs(prev => {
      const initialEditing: Record<string, SongData> = { ...prev };
      songs.forEach(s => {
        // Only set if not already editing or if we want to force refresh
        if (!initialEditing[s.id]) {
          initialEditing[s.id] = JSON.parse(JSON.stringify(s));
        }
      });
      return initialEditing;
    });
    setEditingGlobal(globalConfig);
  }, [songs, globalConfig]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshSongs();
    setIsRefreshing(false);
  };

  const handleFileUpload = async (songId: string | "global", _type: "audio" | "image", file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("songId", songId);
    formData.append("type", _type);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      return data.path;
    } catch (err) {
      console.error("Upload failed:", err);
      return null;
    }
  };

  const saveMetadata = async (id: string, metadata: SongData | GlobalConfig) => {
    try {
      await fetch("/api/metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, metadata }),
      });
      const title = id === "global" ? "Global Settings" : (metadata as SongData).title;
      setSaveStatus(`Saved ${title}`);
      setTimeout(() => setSaveStatus(null), 3000);
      refreshSongs();
    } catch (err) {
      console.error("Save failed:", err);
    }
  };

  const updateSongField = <T extends keyof SongData>(songId: string, field: T, value: SongData[T]) => {
    setEditingSongs(prev => ({
      ...prev,
      [songId]: { ...prev[songId], [field]: value }
    }));
  };

  const updateTrackStyle = (songId: string, track: TrackName, style: Style, field: "file" | "label", value: string) => {
    setEditingSongs(prev => {
      const song = { ...prev[songId] };
      if (!song.tracks[track]) song.tracks[track] = {};
      if (!song.tracks[track]![style]) {
        song.tracks[track]![style] = { file: "", label: style };
      }
      song.tracks[track]![style]![field] = value;
      return { ...prev, [songId]: song };
    });
  };

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans">
      <div className="max-w-6xl mx-auto pb-32">
        <header className="flex justify-between items-center mb-12 bg-zinc-900/50 p-6 rounded-[2rem] border border-zinc-800">
          <Link 
            href="/" 
            className="flex items-center gap-3 px-6 py-4 bg-zinc-800 rounded-2xl border border-zinc-700 hover:bg-zinc-700 transition-all active:scale-90"
          >
            <ArrowLeft size={24} />
            <span className="font-black uppercase tracking-widest text-sm">Exit Admin</span>
          </Link>
          <div className="text-center">
             <h1 className="text-4xl font-black uppercase tracking-tighter">System Console</h1>
             <p className="text-zinc-500 font-bold uppercase tracking-[0.2em] text-xs">Environment Manager</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-3 px-8 py-4 bg-blue-600 rounded-2xl hover:bg-blue-500 active:scale-95 transition-all font-black uppercase tracking-widest text-sm shadow-xl shadow-blue-900/20"
          >
            <RefreshCw size={20} className={isRefreshing ? "animate-spin" : ""} />
            {isRefreshing ? "Scanning..." : "Sync Files"}
          </button>
        </header>

        {saveStatus && (
          <div className="fixed top-8 left-1/2 -translate-x-1/2 bg-green-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest shadow-2xl z-50 animate-bounce">
            {saveStatus}
          </div>
        )}

        {/* Global Settings */}
        <section className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] p-10 mb-12 backdrop-blur-md">
          <h2 className="text-2xl font-black mb-8 flex items-center gap-4 uppercase tracking-tighter text-zinc-400">
            <SettingsIcon className="text-zinc-500" />
            Global Environment
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Background Image Upload */}
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="relative group w-full md:w-64 h-40 bg-black rounded-3xl border-2 border-dashed border-zinc-800 flex items-center justify-center overflow-hidden">
                 {editingGlobal.mainBackgroundImage ? (
                   <img src={editingGlobal.mainBackgroundImage} alt="Main BG" className="w-full h-full object-cover opacity-50 group-hover:opacity-80 transition-opacity" />
                 ) : (
                   <ImageIcon size={48} className="text-zinc-800" />
                 )}
                 <label className="absolute inset-0 cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-sm">
                    <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                      if (e.target.files?.[0]) {
                        const path = await handleFileUpload("global", "image", e.target.files[0]);
                        if (path) setEditingGlobal(prev => ({ ...prev, mainBackgroundImage: path }));
                      }
                    }} />
                    <div className="flex flex-col items-center gap-2">
                      <Upload size={32} />
                      <span className="font-black uppercase text-[10px]">Change Background</span>
                    </div>
                 </label>
              </div>
              <div className="flex-1">
                 <h3 className="text-xl font-black uppercase mb-2">Selection Screen Background</h3>
                 <p className="text-zinc-500 font-bold text-sm">Image appears on the main song selection screen.</p>
              </div>
            </div>

            {/* Logo Image Upload */}
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="relative group w-full md:w-64 h-40 bg-black rounded-3xl border-2 border-dashed border-zinc-800 flex items-center justify-center overflow-hidden">
                 {editingGlobal.logoImage ? (
                   <img src={editingGlobal.logoImage} alt="Global Logo" className="max-w-[80%] max-h-[80%] object-contain opacity-80 group-hover:opacity-100 transition-opacity" />
                 ) : (
                   <div className="text-zinc-800 font-black uppercase text-xl">No Logo</div>
                 )}
                 <label className="absolute inset-0 cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 backdrop-blur-sm">
                    <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                      if (e.target.files?.[0]) {
                        const path = await handleFileUpload("global", "image", e.target.files[0]);
                        if (path) setEditingGlobal(prev => ({ ...prev, logoImage: path }));
                      }
                    }} />
                    <div className="flex flex-col items-center gap-2">
                      <Upload size={32} />
                      <span className="font-black uppercase text-[10px]">Change Logo</span>
                    </div>
                 </label>
              </div>
              <div className="flex-1">
                 <h3 className="text-xl font-black uppercase mb-2">System Logo</h3>
                 <p className="text-zinc-500 font-bold text-sm mb-6">Logo displayed on main and mixer screens.</p>
                 <button 
                  onClick={() => saveMetadata("global", editingGlobal)}
                  className="flex items-center gap-3 px-8 py-4 bg-zinc-100 text-black rounded-2xl hover:bg-white active:scale-95 transition-all font-black uppercase tracking-widest text-xs"
                 >
                   <Save size={18} />
                   Save Global Settings
                 </button>
              </div>
            </div>
          </div>
        </section>

        {/* Song List */}
        <div className="grid gap-6">
          {songs.map((originalSong) => {
            const song = editingSongs[originalSong.id] || originalSong;
            const isExpanded = expandedSong === song.id;

            return (
              <div key={song.id} className={`bg-zinc-900/50 border border-zinc-800 rounded-[2.5rem] overflow-hidden transition-all duration-500 ${isExpanded ? 'shadow-[0_0_80px_rgba(0,0,0,0.8)]' : ''}`}>
                <div 
                  className="p-8 flex items-center justify-between cursor-pointer hover:bg-zinc-800/30 transition-colors"
                  onClick={() => setExpandedSong(isExpanded ? null : song.id)}
                >
                  <div className="flex items-center gap-8">
                     <div className="w-20 h-20 bg-black rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center shrink-0">
                        {song.backgroundImage ? (
                          <img src={song.backgroundImage} alt={song.title} className="w-full h-full object-cover" />
                        ) : (
                          <Music size={32} className="text-zinc-800" />
                        )}
                     </div>
                     <div>
                        <h2 className="text-3xl font-black uppercase tracking-tight">{song.title}</h2>
                        <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs mt-1">{song.artist}</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-6">
                     <div className="hidden md:flex gap-2">
                        {Object.keys(song.tracks).map(t => (
                          <span key={t} className="px-3 py-1 bg-blue-900/30 text-blue-400 rounded-lg text-[10px] font-black uppercase tracking-tighter border border-blue-900/50">
                            {t}
                          </span>
                        ))}
                     </div>
                     <div className="p-4 bg-zinc-800 rounded-full text-zinc-500">
                        {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                     </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-10 border-t border-zinc-800 bg-black/40">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mb-12">
                       <div className="flex flex-col gap-3">
                          <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest pl-2">Session Title</label>
                          <input 
                            type="text" 
                            value={song.title} 
                            onChange={(e) => updateSongField(song.id, "title", e.target.value)}
                            className="bg-zinc-900 border border-zinc-800 rounded-2xl px-6 py-4 font-black uppercase tracking-tight focus:border-blue-500 outline-none transition-all"
                          />
                       </div>
                       <div className="flex flex-col gap-3">
                          <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest pl-2">Artist / Description</label>
                          <input 
                            type="text" 
                            value={song.artist} 
                            onChange={(e) => updateSongField(song.id, "artist", e.target.value)}
                            className="bg-zinc-900 border border-zinc-800 rounded-2xl px-6 py-4 font-black uppercase tracking-tight focus:border-blue-500 outline-none transition-all"
                          />
                       </div>
                       <div className="flex flex-col gap-3">
                          <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest pl-2">Background Image</label>
                          <div className="flex gap-4">
                             <div className="w-16 h-14 bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden shrink-0">
                                {song.backgroundImage && <img src={song.backgroundImage} alt={song.title} className="w-full h-full object-cover" />}
                             </div>
                             <label className="flex-1 cursor-pointer">
                                <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                                  if (e.target.files?.[0]) {
                                    const path = await handleFileUpload(song.id, "image", e.target.files[0]);
                                    if (path) updateSongField(song.id, "backgroundImage", path);
                                  }
                                }} />
                                <div className="h-full bg-zinc-800 rounded-2xl border border-zinc-700 hover:bg-zinc-700 transition-all flex items-center justify-center gap-3 font-black uppercase text-[10px] tracking-widest">
                                   <Upload size={16} /> Upload
                                </div>
                             </label>
                          </div>
                       </div>
                    </div>

                    {/* Tracks Matrix */}
                    <div className="flex flex-col gap-8">
                       <h3 className="text-xl font-black uppercase tracking-tighter border-b border-zinc-800 pb-4 text-blue-500">Stem Configuration</h3>
                       <div className="grid gap-8">
                          {TRACKS.map((trackName) => {
                            const trackData = song.tracks[trackName] || {};
                            return (
                              <div key={trackName} className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                                 <h4 className="font-black uppercase tracking-widest text-sm mb-6 text-zinc-400">{trackName}</h4>
                                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {STYLES.map((style) => {
                                      const styleConfig = trackData[style];
                                      return (
                                        <div key={style} className={`p-5 rounded-2xl border-2 transition-all ${styleConfig ? 'bg-zinc-800 border-zinc-700 shadow-lg' : 'bg-transparent border-dashed border-zinc-800 opacity-40 hover:opacity-100'}`}>
                                           <div className="flex flex-col gap-4">
                                              <div className="flex items-center justify-between">
                                                 <span className="text-[10px] font-black uppercase tracking-tighter text-zinc-500">{style}</span>
                                                 {styleConfig && (
                                                   <button 
                                                    onClick={() => {
                                                      const newTracks = { ...song.tracks };
                                                      delete newTracks[trackName]![style];
                                                      updateSongField(song.id, "tracks", newTracks);
                                                    }}
                                                    className="text-zinc-600 hover:text-red-500 transition-colors"
                                                   >
                                                     <Trash2 size={14} />
                                                   </button>
                                                 )}
                                              </div>
                                              <input 
                                                type="text"
                                                placeholder={`Label for ${style}`}
                                                value={styleConfig?.label || ""}
                                                onChange={(e) => updateTrackStyle(song.id, trackName, style, "label", e.target.value)}
                                                className="bg-black/30 border border-zinc-700/50 rounded-xl px-4 py-2 text-sm font-bold uppercase tracking-tight focus:border-blue-500 outline-none"
                                              />
                                              <label className="cursor-pointer group">
                                                 <input type="file" className="hidden" accept="audio/wav" onChange={async (e) => {
                                                   if (e.target.files?.[0]) {
                                                     const path = await handleFileUpload(song.id, "audio", e.target.files[0]);
                                                     if (path) {
                                                       updateTrackStyle(song.id, trackName, style, "file", e.target.files[0].name);
                                                     }
                                                   }
                                                 }} />
                                                 <div className="flex items-center gap-2 text-zinc-500 hover:text-blue-400 transition-colors">
                                                    <Music size={14} />
                                                    <span className="text-[10px] font-bold truncate max-w-[120px]">
                                                       {styleConfig?.file || "Link Wav File"}
                                                    </span>
                                                 </div>
                                              </label>
                                           </div>
                                        </div>
                                      );
                                    })}
                                 </div>
                              </div>
                            );
                          })}
                       </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-12 flex justify-end gap-6">
                       <button 
                        onClick={() => setExpandedSong(null)}
                        className="px-8 py-4 text-zinc-500 font-black uppercase tracking-widest text-xs hover:text-zinc-300 transition-all"
                       >
                         Discard Changes
                       </button>
                       <button 
                        onClick={() => saveMetadata(song.id, song)}
                        className="flex items-center gap-3 px-10 py-5 bg-blue-600 text-white rounded-3xl hover:bg-blue-500 active:scale-95 transition-all font-black uppercase tracking-widest text-sm shadow-2xl shadow-blue-900/40"
                       >
                         <Save size={20} />
                         Save Session Data
                       </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Help */}
        <div className="mt-20 flex flex-col items-center">
           <div className="w-20 h-1 bg-zinc-800 rounded-full mb-8"></div>
           <p className="text-zinc-600 font-bold uppercase tracking-[0.4em] text-[10px] text-center max-w-sm leading-relaxed">
             Studio Kiosk Admin v2.0<br />
             Secure Environment — Access Restricted
           </p>
        </div>
      </div>
    </div>
  );
}
