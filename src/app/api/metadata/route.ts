import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const songId = data.id; // "global" for global settings
    const metadata = data.metadata;

    if (songId === "global") {
      const globalPath = path.join(process.cwd(), "public", "Wav", "global.json");
      await fs.writeFile(globalPath, JSON.stringify(metadata, null, 2));
    } else {
      const songPath = path.join(process.cwd(), "public", "Wav", songId);
      const metadataPath = path.join(songPath, "metadata.json");
      
      // Ensure folder exists
      await fs.mkdir(songPath, { recursive: true });
      await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to save metadata:", error);
    return NextResponse.json({ error: "Failed to save metadata" }, { status: 500 });
  }
}
