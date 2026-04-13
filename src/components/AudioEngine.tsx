"use client";

import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import * as Tone from "tone";

export type Style = "Original" | "S1" | "S2" | "S3";
export type TrackName = "Vocals" | "Drums" | "Bass" | "Guitar" | "Synth";

export const TRACKS: TrackName[] = ["Vocals", "Drums", "Bass", "Guitar", "Synth"];
export const STYLES: Style[] = ["Original", "S1", "S2", "S3"];

export interface StyleConfig {
  file: string;
  label: string;
}

export interface SongData {
  id: string;
  title: string;
  artist: string;
  backgroundImage?: string | null;
  tracks: Partial<Record<TrackName, Partial<Record<Style, StyleConfig>>>>;
}

export interface GlobalConfig {
  mainBackgroundImage?: string | null;
  logoImage?: string | null;
}

interface TrackState {
  style: Style;
  isMuted: boolean;
}

interface AudioEngineContextType {
  isPlaying: boolean;
  isLoaded: boolean;
  songs: SongData[];
  globalConfig: GlobalConfig;
  currentSong: string | null;
  activeSongData: SongData | null;
  trackStates: Record<string, TrackState>;
  masterVolume: number;
  currentTime: number;
  duration: number;
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  refreshSongs: () => Promise<void>;
  loadSong: (songId: string) => Promise<void>;
  setTrackStyle: (track: string, style: Style) => void;
  toggleMute: (track: string) => void;
  setMasterVolume: (volume: number) => void;
}

const AudioEngineContext = createContext<AudioEngineContextType | null>(null);

export const AudioEngineProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [songs, setSongs] = useState<SongData[]>([]);
  const [globalConfig, setGlobalConfig] = useState<GlobalConfig>({});
  const [currentSong, setCurrentSong] = useState<string | null>(null);
  const [activeSongData, setActiveSongData] = useState<SongData | null>(null);
  const [masterVolume, setMasterVolumeState] = useState(0); 
  const [trackStates, setTrackStates] = useState<Record<string, TrackState>>({});
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const trackGainsRef = useRef<Record<string, Tone.Volume>>({});
  const playersRef = useRef<Record<string, Record<string, Tone.Player>>>({});
  const animationFrameRef = useRef<number | null>(null);
  const masterVolumeNodeRef = useRef<Tone.Volume | null>(null);
  const loadIdRef = useRef(0);

  const refreshSongs = useCallback(async () => {
    try {
      const res = await fetch("/api/songs");
      const data = await res.json();
      setSongs(data.songs || []);
      setGlobalConfig(data.globalConfig || {});
    } catch (err) {
      console.error("Failed to fetch songs:", err);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchInitialData = async () => {
      try {
        const res = await fetch("/api/songs");
        const data = await res.json();
        if (isMounted) {
          setSongs(data.songs || []);
          setGlobalConfig(data.globalConfig || {});
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      }
    };
    fetchInitialData();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    // Initialize master volume node
    masterVolumeNodeRef.current = new Tone.Volume(0).toDestination();
    
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      Object.values(trackGainsRef.current).forEach(g => {
        g.disconnect();
        g.dispose();
      });
      Object.values(playersRef.current).forEach(tp => {
        Object.values(tp).forEach(p => {
          p.stop();
          p.unsync();
          p.dispose();
        });
      });
      masterVolumeNodeRef.current?.dispose();
    };
  }, []);

  const updateTimeRef = useRef<() => void>(() => {});

  useEffect(() => {
    updateTimeRef.current = () => {
      if (Tone.getTransport().state === "started") {
        setCurrentTime(Tone.getTransport().seconds);
      }
      animationFrameRef.current = requestAnimationFrame(() => updateTimeRef.current());
    };
  }, []);

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(() => updateTimeRef.current());
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const loadSong = useCallback(async (songId: string) => {
    const currentLoadId = ++loadIdRef.current;
    setIsLoaded(false);
    setIsPlaying(false);
    setCurrentSong(songId);
    
    // Stop and clear transport
    Tone.getTransport().stop();
    Tone.getTransport().cancel(0);
    Tone.getTransport().seconds = 0;
    setCurrentTime(0);

    // Dispose old stuff thoroughly
    Object.values(trackGainsRef.current).forEach(g => {
      g.disconnect();
      g.dispose();
    });
    Object.values(playersRef.current).forEach(tp => {
      Object.values(tp).forEach(p => {
        p.stop();
        p.unsync();
        p.dispose();
      });
    });
    trackGainsRef.current = {};
    playersRef.current = {};

    let song = songs.find(s => s.id === songId);
    if (!song) {
      const res = await fetch("/api/songs");
      if (currentLoadId !== loadIdRef.current) return;
      
      const data = await res.json();
      const fetchedSongs: SongData[] = data.songs || [];
      setSongs(fetchedSongs);
      song = fetchedSongs.find(s => s.id === songId);
    }

    if (!song) {
      console.error(`Song ${songId} not found`);
      setIsLoaded(true);
      return;
    }

    if (currentLoadId !== loadIdRef.current) return;

    setActiveSongData(song);

    const initialStates: Record<string, TrackState> = {};
    const loadPromises: Promise<void>[] = [];
    let maxDuration = 0;

    const activeTrackNames = Object.keys(song.tracks) as TrackName[];

    activeTrackNames.forEach((trackName) => {
      // Trace: Player -> TrackVolumeNode (trackGain) -> MasterVolumeNode -> toDestination()
      const trackGain = new Tone.Volume(0).connect(masterVolumeNodeRef.current!);
      trackGainsRef.current[trackName] = trackGain;
      playersRef.current[trackName] = {};

      const styleConfigs = song!.tracks[trackName] || {};
      const styles = Object.keys(styleConfigs) as Style[];
      const defaultStyle: Style = styles.includes("Original") ? "Original" : styles[0];
      
      initialStates[trackName] = { 
        style: defaultStyle, 
        isMuted: false 
      };

      styles.forEach((style) => {
        const config = styleConfigs[style]!;
        const url = `/Wav/${songId}/${config.file}`;
        const player = new Tone.Player().connect(trackGain);
        player.sync().start(0);
        playersRef.current[trackName][style] = player;

        // Initially mute all players except the default style using volume.value
        // -Infinity is strictly silent
        player.volume.value = style === defaultStyle ? 0 : -Infinity;

        const promise = new Promise<void>((resolve) => {
          player.load(url).then(() => {
            if (player.buffer.duration > maxDuration) {
              maxDuration = player.buffer.duration;
            }
            resolve();
          }).catch(err => {
            console.warn(`Failed to load ${url}`, err);
            resolve();
          });
        });
        loadPromises.push(promise);
      });
    });

    if (currentLoadId !== loadIdRef.current) return;

    setTrackStates(initialStates);
    await Promise.all(loadPromises);
    
    if (currentLoadId !== loadIdRef.current) return;

    setDuration(maxDuration);
    setIsLoaded(true);
  }, [songs]);

  const play = useCallback(async () => {
    if (Tone.getContext().state !== "running") {
      await Tone.start();
    }
    Tone.getTransport().start();
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    Tone.getTransport().pause();
    setIsPlaying(false);
  }, []);

  const seek = useCallback((seconds: number) => {
    const wasPlaying = Tone.getTransport().state === "started";
    
    let newTime = seconds;
    if (duration > 0) {
       newTime = Math.max(0, Math.min(duration, seconds));
    } else {
       newTime = Math.max(0, seconds);
    }

    // Fix seek bug: pause before seek, resume after if it was playing
    if (wasPlaying) Tone.getTransport().pause();
    Tone.getTransport().seconds = newTime;
    setCurrentTime(newTime);
    if (wasPlaying) Tone.getTransport().start();
    
  }, [duration]);

  const setTrackStyle = useCallback((track: string, style: Style) => {
    setTrackStates(prev => ({
      ...prev,
      [track]: { ...prev[track], style }
    }));

    const trackPlayers = playersRef.current[track];
    if (trackPlayers) {
      Object.keys(trackPlayers).forEach(s => {
        // Use -Infinity for absolute silence
        trackPlayers[s].volume.value = s === style ? 0 : -Infinity;
      });
    }
  }, []);

  const toggleMute = useCallback((track: string) => {
    setTrackStates(prev => {
      if (!prev[track]) return prev;
      const isMuted = !prev[track].isMuted;
      const newState = {
        ...prev,
        [track]: { ...prev[track], isMuted }
      };
      
      const gain = trackGainsRef.current[track];
      if (gain) {
        // Use Tone.Volume's mute property
        gain.mute = isMuted;
      }
      
      return newState;
    });
  }, []);

  const setMasterVolume = useCallback((volume: number) => {
    setMasterVolumeState(volume);
    if (masterVolumeNodeRef.current) {
      masterVolumeNodeRef.current.volume.rampTo(volume, 0.1);
    }
  }, []);

  return (
    <AudioEngineContext.Provider value={{
      isPlaying,
      isLoaded,
      songs,
      globalConfig,
      currentSong,
      activeSongData,
      trackStates,
      masterVolume,
      currentTime,
      duration,
      play,
      pause,
      seek,
      refreshSongs,
      loadSong,
      setTrackStyle,
      toggleMute,
      setMasterVolume,
    }}>
      {children}
    </AudioEngineContext.Provider>
  );
};

export const useAudioEngine = () => {
  const context = useContext(AudioEngineContext);
  if (!context) {
    throw new Error("useAudioEngine must be used within an AudioEngineProvider");
  }
  return context;
};
