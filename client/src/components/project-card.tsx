import { type Project } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Play, Clock, BarChart2, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { Link } from "wouter";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const statusColors = {
    pending: "text-yellow-500 bg-yellow-500/10",
    processing: "text-blue-500 bg-blue-500/10",
    completed: "text-green-500 bg-green-500/10",
    failed: "text-red-500 bg-red-500/10",
  };

  const statusIcons = {
    pending: Clock,
    processing: Loader2,
    completed: CheckCircle2,
    failed: AlertCircle,
  };

  const StatusIcon = statusIcons[project.status as keyof typeof statusIcons] || Clock;

  return (
    <Link href={`/projects/${project.id}`}>
      <div className="group cursor-pointer">
        <div className="glass-card rounded-2xl p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-2xl hover:-translate-y-1 relative overflow-hidden">
          {/* Background Glow Effect on Hover */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-2 ${statusColors[project.status as keyof typeof statusColors] || "text-gray-500"}`}>
                <StatusIcon className={`w-3 h-3 ${project.status === 'processing' ? 'animate-spin' : ''}`} />
                <span className="capitalize">{project.status === 'pending' ? 'Aguardando' : project.status === 'processing' ? 'Processando' : project.status === 'completed' ? 'Concluído' : 'Erro'}</span>
              </div>
              <span className="text-xs text-muted-foreground font-mono">
                {project.createdAt && formatDistanceToNow(new Date(project.createdAt), { addSuffix: true, locale: ptBR })}
              </span>
            </div>

            <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-primary transition-colors">
              {project.title}
            </h3>

            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6 line-clamp-1">
              <Play className="w-3 h-3" />
              {project.youtubeUrl}
            </div>

            <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-medium">Viral Score</span>
              </div>
              <span className={`text-lg font-bold font-mono ${
                (project.viralScore || 0) > 80 ? "text-green-400" : 
                (project.viralScore || 0) > 50 ? "text-yellow-400" : "text-gray-400"
              }`}>
                {project.viralScore || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
