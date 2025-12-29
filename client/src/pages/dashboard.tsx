import { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { useProjects, useCreateProject } from "@/hooks/use-projects";
import { ProjectCard } from "@/components/project-card";
import { ShinyButton } from "@/components/ui/shiny-button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, Plus, Youtube, Video, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: projects, isLoading } = useProjects();
  const createProjectMutation = useCreateProject();
  const [newProjectUrl, setNewProjectUrl] = useState("");
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectUrl) return;
    
    // Simple mock title if empty
    const title = newProjectTitle || `Projeto ${new Date().toLocaleDateString()}`;
    
    createProjectMutation.mutate({
      title,
      youtubeUrl: newProjectUrl,
      status: "pending", // Schema default, but being explicit
      viralScore: 0
    }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setNewProjectUrl("");
        setNewProjectTitle("");
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-display font-bold text-white mb-2">Meus Projetos</h1>
            <p className="text-muted-foreground">Gerencie e acompanhe seus vídeos virais.</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <ShinyButton variant="secondary" className="w-full md:w-auto">
                <Plus className="w-4 h-4" /> Novo Projeto
              </ShinyButton>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 text-white sm:max-w-lg rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-display font-bold">Novo Projeto Viral</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-6 mt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Link do YouTube</label>
                  <div className="relative">
                    <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <Input 
                      placeholder="https://youtube.com/watch?v=..." 
                      value={newProjectUrl}
                      onChange={(e) => setNewProjectUrl(e.target.value)}
                      className="pl-10 bg-black/40 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Título do Projeto (Opcional)</label>
                  <div className="relative">
                    <Video className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <Input 
                      placeholder="Ex: Podcast #42 - Cortes" 
                      value={newProjectTitle}
                      onChange={(e) => setNewProjectTitle(e.target.value)}
                      className="pl-10 bg-black/40 border-white/10 text-white h-12 rounded-xl focus-visible:ring-primary"
                    />
                  </div>
                </div>
                <ShinyButton 
                  type="submit" 
                  className="w-full"
                  disabled={createProjectMutation.isPending}
                >
                  {createProjectMutation.isPending ? "Iniciando..." : "Criar Mágica ✨"}
                </ShinyButton>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Carregando seus projetos...</p>
          </div>
        ) : projects?.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center border-dashed border-2 border-white/10">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <Video className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Nenhum projeto ainda</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Comece colando um link do YouTube para nossa IA analisar e criar cortes virais.
            </p>
            <ShinyButton variant="outline" onClick={() => setIsDialogOpen(true)}>
              Criar Primeiro Projeto
            </ShinyButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects?.map((project) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
