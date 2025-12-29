import ytdl from "ytdl-core";
import { exec } from "child_process";
import { promisify } from "util";
import * as fs from "fs";
import * as path from "path";

const execAsync = promisify(exec);

/**
 * Download video from YouTube using ytdl-core
 * Returns path to downloaded video
 */
export async function downloadYouTubeVideo(
  youtubeUrl: string,
  outputDir: string
): Promise<string> {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, "video.mp4");

  try {
    // Get stream info
    const info = await ytdl.getInfo(youtubeUrl);
    const videoTitle = info.videoDetails.title
      .replace(/[^a-zA-Z0-9]/g, "_")
      .substring(0, 30);

    // Download best video format
    const stream = ytdl(youtubeUrl, {
      quality: "highest",
      filter: (format) => format.container === "mp4",
    });

    return new Promise((resolve, reject) => {
      stream.on("error", reject);
      stream
        .pipe(fs.createWriteStream(outputPath))
        .on("error", reject)
        .on("finish", () => resolve(outputPath));
    });
  } catch (error) {
    throw new Error(
      `Failed to download YouTube video: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Extract video info (duration, fps, resolution)
 */
export async function getVideoInfo(
  videoPath: string
): Promise<{ duration: number; fps: number; width: number; height: number }> {
  try {
    const { stdout } = await execAsync(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1:csv=p=0 "${videoPath}"`
    );
    const duration = parseFloat(stdout);

    const { stdout: fps_output } = await execAsync(
      `ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of default=noprint_wrappers=1:nokey=1:csv=p=0 "${videoPath}"`
    );
    const [fpNum, fpDen] = fps_output.trim().split("/").map(Number);
    const fps = fpNum / fpDen;

    const { stdout: res_output } = await execAsync(
      `ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of default=noprint_wrappers=1:nokey=1:csv=p=0 "${videoPath}"`
    );
    const [width, height] = res_output.trim().split(",").map(Number);

    return { duration, fps, width, height };
  } catch (error) {
    throw new Error(
      `Failed to get video info: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Extract frame at specific timestamp (in seconds)
 */
export async function extractFrame(
  videoPath: string,
  timestamp: number,
  outputPath: string
): Promise<void> {
  try {
    await execAsync(
      `ffmpeg -ss ${timestamp} -i "${videoPath}" -vframes 1 -f image2 "${outputPath}" -y 2>/dev/null`
    );
  } catch (error) {
    throw new Error(
      `Failed to extract frame: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Cut video segment
 */
export async function cutVideoSegment(
  videoPath: string,
  startTime: number,
  endTime: number,
  outputPath: string
): Promise<void> {
  try {
    const duration = endTime - startTime;
    await execAsync(
      `ffmpeg -ss ${startTime} -i "${videoPath}" -t ${duration} -c:v libx264 -c:a aac -y "${outputPath}" 2>/dev/null`
    );
  } catch (error) {
    throw new Error(
      `Failed to cut video segment: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
