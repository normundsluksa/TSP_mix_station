import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const songId = formData.get("songId") as string; // Optional: "global" for main screen
    // type is present in formData but not used for file system logic yet

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = file.name;
    
    let targetDir = path.join(process.cwd(), "public", "Wav");
    if (songId && songId !== "global") {
      targetDir = path.join(targetDir, songId);
    }

    // Ensure directory exists
    await fs.mkdir(targetDir, { recursive: true });

    const filePath = path.join(targetDir, fileName);
    await fs.writeFile(filePath, buffer);

    return NextResponse.json({ 
      success: true, 
      fileName: fileName,
      path: songId === "global" ? `/Wav/${fileName}` : `/Wav/${songId}/${fileName}`
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
