import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export type Style = "Original" | "S1" | "S2" | "S3";
export type TrackName = "Vocals" | "Drums" | "Bass" | "Guitar" | "Synth";

export interface StyleConfig {
  file: string;
  label: string;
}

export interface SongMetadata {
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

const VALID_TRACKS: TrackName[] = ["Vocals", "Drums", "Bass", "Guitar", "Synth"];
const VALID_STYLES: Style[] = ["Original", "S1", "S2", "S3"];

export async function GET() {
  const wavDir = path.join(process.cwd(), "public", "Wav");

  try {
    // Ensure the Wav directory exists
    await fs.mkdir(wavDir, { recursive: true });

    // Load global config
    let globalConfig: GlobalConfig = {};
    const globalPath = path.join(wavDir, "global.json");
    try {
      const data = await fs.readFile(globalPath, "utf-8");
      globalConfig = JSON.parse(data);
    } catch {
      // Create default global config
      await fs.writeFile(globalPath, JSON.stringify(globalConfig, null, 2));
    }

    const entries = await fs.readdir(wavDir, { withFileTypes: true });
    const folders = entries.filter((entry) => entry.isDirectory());

    const songs: SongMetadata[] = await Promise.all(
      folders.map(async (folder) => {
        const songId = folder.name;
        const songPath = path.join(wavDir, songId);
        const metadataPath = path.join(songPath, "metadata.json");

        let metadata: SongMetadata;

        try {
          const data = await fs.readFile(metadataPath, "utf-8");
          metadata = JSON.parse(data);
        } catch {
          // No metadata.json, perform initial scan and create it
          const files = await fs.readdir(songPath);
          const tracks: SongMetadata["tracks"] = {};
          let backgroundImage: string | null = null;

          files.forEach((file) => {
            const lowerFile = file.toLowerCase();
            if (lowerFile.startsWith("bg") && [".jpg", ".jpeg", ".png", ".webp"].some(ext => lowerFile.endsWith(ext))) {
              backgroundImage = `/Wav/${songId}/${file}`;
            }

            if (!lowerFile.endsWith(".wav")) return;
            const nameWithoutExt = path.parse(file).name;
            const parts = nameWithoutExt.split("_");

            if (parts.length >= 2) {
              const track = parts[0] as TrackName;
              const style = parts[1] as Style;

              if (VALID_TRACKS.includes(track) && VALID_STYLES.includes(style)) {
                if (!tracks[track]) tracks[track] = {};
                tracks[track]![style] = {
                  file: file,
                  label: style
                };
              }
            }
          });

          metadata = {
            id: songId,
            title: songId,
            artist: "Local Track",
            backgroundImage,
            tracks,
          };

          // Save the generated metadata
          await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2));
        }

        return metadata;
      })
    );

    return NextResponse.json({ songs, globalConfig });
  } catch (error) {
    console.error("Failed to scan Wav directory:", error);
    return NextResponse.json({ error: "Failed to scan songs" }, { status: 500 });
  }
}
