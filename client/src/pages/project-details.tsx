import { useProject } from "@/hooks/use-projects";
import { useProcessProject } from "@/hooks/use-process-project";
import { Navbar } from "@/components/layout/navbar";
import { ShinyButton } from "@/components/ui/shiny-button";
import { Loader2, Download, Share2, ArrowLeft, Play, AlertCircle, Zap } from "lucide-react";
import { Link, useRoute } from "wouter";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export default function ProjectDetails() {
  const [, params] = useRoute("/projects/:id");
  const projectId = parseInt(params?.id || "0");
  const { data: project, isLoading, error, refetch } = useProject(projectId);
  const { process, isProcessing, updates, error: processError } = useProcessProject(projectId);
  const [showProgress, setShowProgress] = useState(false);

  useEffect(() => {
    if (updates.length > 0) {
      setShowProgress(true);
    }
  }, [updates]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Projeto não encontrado</h2>
        <Link href="/dashboard">
          <ShinyButton variant="outline">Voltar ao Dashboard</ShinyButton>
        </Link>
      </div>
    );
  }

  const isProcessing_check = project.status === "pending" || project.status === "processing" || isProcessing;

  const handleProcessClick = async () => {
    setShowProgress(true);
    await process();
    // Refresh project data after processing
    setTimeout(() => refetch(), 2000);
  };

  const latestUpdate = updates.length > 0 ? updates[updates.length - 1] : null;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <Link href="/dashboard">
          <button className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-8 group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Voltar
          </button>
        </Link>

        {/* Header */}
        <div className="flex flex-col lg:flex-row gap-8 mb-12">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-4">
              <h1 className="text-3xl md:text-4xl font-display font-bold text-white leading-tight">
                {project.title}
              </h1>
              <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                isProcessing_check ? "bg-blue-500/20 text-blue-400" : "bg-green-500/20 text-green-400"
              }`}>
                {isProcessing_check ? "Processando IA" : "Finalizado"}
              </div>
            </div>
            <p className="text-muted-foreground flex items-center gap-2">
              <Play className="w-4 h-4" />
              Link original: <a href={project.youtubeUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline truncate max-w-md block">{project.youtubeUrl}</a>
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-center px-6 py-3 bg-white/5 rounded-2xl border border-white/10">
              <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Viral Score</div>
              <div className="text-3xl font-display font-bold text-gradient">{project.viralScore || 0}</div>
            </div>
            {project.status === "pending" && (
              <button
                onClick={handleProcessClick}
                disabled={isProcessing}
                className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white rounded-2xl font-bold transition-all"
              >
                <Zap className="w-4 h-4" />
                {isProcessing ? "Processando..." : "Processar Vídeo"}
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Player Placeholder */}
          <div className="lg:col-span-2 space-y-6">
            <div className="aspect-video bg-black rounded-2xl border border-white/10 overflow-hidden relative group">
              {isProcessing || showProgress ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-20 p-6">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-4" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-bold text-primary">IA</span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Processando Vídeo</h3>
                  {latestUpdate && (
                    <>
                      <p className="text-muted-foreground text-sm mb-4">{latestUpdate.message}</p>
                      {latestUpdate.progress !== undefined && (
                        <div className="w-full max-w-xs bg-white/10 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-primary h-full transition-all duration-300"
                            style={{ width: `${latestUpdate.progress}%` }}
                          />
                        </div>
                      )}
                    </>
                  )}
                  {processError && (
                    <p className="text-red-400 text-sm mt-4">{processError}</p>
                  )}
                </div>
              ) : (
                // Mock Player UI
                <div className="w-full h-full bg-zinc-900 flex items-center justify-center relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 hover:scale-110 transition-transform duration-300 group">
                      <Play className="w-8 h-8 text-white fill-white ml-1 group-hover:text-primary group-hover:fill-primary transition-colors" />
                    </button>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                    <div className="h-1 bg-white/20 rounded-full mb-4 overflow-hidden">
                      <div className="h-full w-1/3 bg-primary rounded-full" />
                    </div>
                    <div className="flex justify-between text-white text-sm font-medium">
                      <span>00:00</span>
                      <span>12:42</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Cuts List */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-white/10 rounded-2xl p-6 h-full flex flex-col">
              <h3 className="text-xl font-bold text-white mb-6">Cortes Gerados</h3>
              
              {isProcessing ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 space-y-4">
                  <div className="w-full h-24 bg-white/5 rounded-xl animate-pulse" />
                  <div className="w-full h-24 bg-white/5 rounded-xl animate-pulse" />
                  <div className="w-full h-24 bg-white/5 rounded-xl animate-pulse" />
                </div>
              ) : (
                <div className="space-y-4 flex-1 overflow-y-auto pr-2 max-h-[500px] custom-scrollbar">
                  {project.cuts?.map((cut, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="group bg-white/5 hover:bg-white/10 border border-white/5 hover:border-primary/50 rounded-xl p-4 transition-all cursor-pointer"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-mono text-muted-foreground bg-black/30 px-2 py-1 rounded">
                          {cut.start} - {cut.end}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className={`text-sm font-bold ${
                            cut.viral_score > 80 ? "text-green-400" : "text-yellow-400"
                          }`}>
                            {cut.viral_score}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-white font-medium line-clamp-2 mb-3">
                        {cut.caption}
                      </p>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity justify-end">
                        <button className="p-2 hover:bg-white/10 rounded-lg text-white" title="Download">
                          <Download className="w-4 h-4" />
                        </button>
                        <button className="p-2 hover:bg-white/10 rounded-lg text-white" title="Compartilhar">
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  
                  {(!project.cuts || project.cuts.length === 0) && (
                    <div className="text-center text-muted-foreground py-10">
                      Nenhum corte encontrado.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
