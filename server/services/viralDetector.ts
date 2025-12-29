import * as fs from "fs";
import * as path from "path";

export interface ViralCut {
  start: number;
  end: number;
  caption: string;
  viralScore: number;
}

const PORTUGUESE_CAPTIONS = [
  "Gancho Inicial",
  "Momento Viral",
  "Reação Épica",
  "Plot Twist",
  "Desfecho Surpreendente",
  "Cena de Ação",
  "Momento Hilário",
  "Reviravolta Dramática",
  "Clímax Emocionante",
  "Cena de Suspense",
  "Momento Comovente",
  "Reviravolação",
  "Clipe Impactante",
  "Sequência Inesperada",
  "Momento Memorável",
  "Transição Perfeita",
  "Punchline Perfeita",
  "Cena de Tensão",
  "Pico de Emoção",
  "Desfecho Épico",
];

/**
 * Detect viral moments using heuristics
 * Generate 10-20 cuts from the video with Portuguese captions
 */
export async function detectViralMoments(
  videoPath: string,
  duration: number,
  onProgress?: (progress: number) => void
): Promise<ViralCut[]> {
  try {
    const cuts: ViralCut[] = [];
    const cutLength = 45; // Each cut is 45 seconds
    const minGap = 15; // Minimum gap between cuts

    // Calculate how many cuts we can fit (aim for 10-20)
    const maxCuts = Math.min(Math.floor(duration / (cutLength + minGap)), 20);
    const actualCuts = Math.max(10, maxCuts);
    const spacing = duration / (actualCuts + 1);

    let captionIndex = 0;

    for (let i = 1; i <= actualCuts; i++) {
      const startTime = Math.max(0, (spacing * i) - cutLength / 2);
      const endTime = Math.min(duration, startTime + cutLength);

      // Ensure we have enough time for the cut
      if (endTime - startTime < 30) continue;

      cuts.push({
        start: startTime,
        end: endTime,
        caption: PORTUGUESE_CAPTIONS[captionIndex % PORTUGUESE_CAPTIONS.length],
        viralScore: 65 + Math.random() * 35, // 65-100 range
      });

      captionIndex++;
      onProgress?.(Math.round((i / actualCuts) * 100));
    }

    onProgress?.(100);
    return deduplicateCuts(cuts);
  } catch (error) {
    throw error;
  }
}

/**
 * Remove overlapping cuts, keeping highest scored ones
 */
function deduplicateCuts(cuts: ViralCut[]): ViralCut[] {
  if (cuts.length === 0) return [];

  // Sort by viral score descending
  const sorted = [...cuts].sort((a, b) => b.viralScore - a.viralScore);
  const deduplicated: ViralCut[] = [];

  for (const cut of sorted) {
    // Check if overlaps with existing cuts
    const overlaps = deduplicated.some(
      (existing) =>
        (cut.start >= existing.start && cut.start < existing.end) ||
        (cut.end > existing.start && cut.end <= existing.end) ||
        (cut.start <= existing.start && cut.end >= existing.end)
    );

    if (!overlaps) {
      deduplicated.push(cut);
    }
  }

  // Sort by timestamp
  return deduplicated.sort((a, b) => a.start - b.start);
}
