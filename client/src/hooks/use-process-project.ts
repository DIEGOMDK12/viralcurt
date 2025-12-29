import { useState, useCallback } from "react";

export interface ProcessingUpdate {
  type: "downloading" | "analyzing" | "cutting" | "complete" | "error";
  progress?: number;
  totalSteps?: number;
  currentStep?: number;
  message?: string;
  cuts?: Array<{
    start: number;
    end: number;
    caption: string;
    viralScore: number;
  }>;
}

export function useProcessProject(projectId: number) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [updates, setUpdates] = useState<ProcessingUpdate[]>([]);
  const [error, setError] = useState<string | null>(null);

  const process = useCallback(async () => {
    setIsProcessing(true);
    setError(null);
    setUpdates([]);

    try {
      const response = await fetch(`/api/projects/${projectId}/process`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Falha ao iniciar processamento");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("Falha ao obter resposta");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const update = JSON.parse(line.slice(6)) as ProcessingUpdate;
              setUpdates((prev) => [...prev, update]);

              if (update.type === "error") {
                setError(update.message || "Erro desconhecido");
                setIsProcessing(false);
                return;
              }

              if (update.type === "complete") {
                setIsProcessing(false);
              }
            } catch (e) {
              console.error("Erro ao parsear update:", e);
            }
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      setError(message);
      setIsProcessing(false);
    }
  }, [projectId]);

  return { process, isProcessing, updates, error };
}
