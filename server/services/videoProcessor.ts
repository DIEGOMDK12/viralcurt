import * as path from "path";
import * as fs from "fs";
import { downloadYouTubeVideo, getVideoInfo, cutVideoSegment } from "./youtube";
import { detectViralMoments, type ViralCut } from "./viralDetector";
import { storage } from "../storage";

const VIDEOS_DIR = path.join("/tmp", "videos");
const CUTS_DIR = path.join("/tmp", "cuts");

export interface ProcessingProgress {
  type: "downloading" | "analyzing" | "cutting" | "complete" | "error";
  progress?: number;
  totalSteps?: number;
  currentStep?: number;
  message?: string;
  cuts?: ViralCut[];
}

/**
 * Full pipeline: Download → Analyze → Cut → Save
 */
export async function processYouTubeVideo(
  projectId: number,
  youtubeUrl: string,
  onProgress: (update: ProcessingProgress) => void
): Promise<ViralCut[]> {
  try {
    // Step 1: Download
    onProgress({
      type: "downloading",
      progress: 10,
      message: "Baixando vídeo do YouTube...",
    });

    const projectDir = path.join(VIDEOS_DIR, `project_${projectId}`);
    const videoPath = await downloadYouTubeVideo(youtubeUrl, projectDir);
    
    onProgress({
      type: "downloading",
      progress: 100,
      message: "Vídeo baixado com sucesso",
    });

    // Step 2: Get video info
    onProgress({
      type: "analyzing",
      progress: 10,
      message: "Analisando vídeo...",
    });

    let videoInfo;
    try {
      videoInfo = await getVideoInfo(videoPath);
    } catch (e) {
      // If ffprobe fails, estimate duration
      console.warn("Could not get video info, using estimate:", e);
      videoInfo = { duration: 300, fps: 30, width: 1920, height: 1080 };
    }
    const duration = videoInfo.duration;

    // Step 3: Detect viral moments
    const cuts = await detectViralMoments(videoPath, duration, (progress) => {
      onProgress({
        type: "analyzing",
        progress,
        message: `Detectando momentos virais... ${progress}%`,
      });
    });

    onProgress({
      type: "analyzing",
      progress: 100,
      message: `Encontrados ${cuts.length} cortes virais`,
    });

    // Step 4: Generate cuts
    onProgress({
      type: "cutting",
      progress: 0,
      totalSteps: cuts.length,
      message: "Gerando cortes...",
    });

    const cutsDir = path.join(CUTS_DIR, `project_${projectId}`);
    if (!fs.existsSync(cutsDir)) {
      fs.mkdirSync(cutsDir, { recursive: true });
    }

    const processedCuts: ViralCut[] = [];
    for (let i = 0; i < cuts.length; i++) {
      const cut = cuts[i];
      const outputPath = path.join(
        cutsDir,
        `corte_${i + 1}_${Date.now()}.mp4`
      );

      await cutVideoSegment(videoPath, cut.start, cut.end, outputPath);
      processedCuts.push(cut);

      onProgress({
        type: "cutting",
        currentStep: i + 1,
        totalSteps: cuts.length,
        progress: Math.round(((i + 1) / cuts.length) * 100),
        message: `Corte ${i + 1}/${cuts.length} pronto`,
      });
    }

    // Step 5: Save to database
    const highestScore = processedCuts.reduce(
      (max, cut) => Math.max(max, cut.viralScore),
      0
    );
    await storage.updateProjectStatus(
      projectId,
      "completed",
      processedCuts,
      highestScore
    );

    onProgress({
      type: "complete",
      message: `Processamento completo! ${processedCuts.length} cortes criados`,
      cuts: processedCuts,
    });

    return processedCuts;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    onProgress({
      type: "error",
      message: `Erro: ${message}`,
    });
    throw error;
  }
}
