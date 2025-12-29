import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/navbar";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Loader2, Check } from "lucide-react";
import { Link } from "wouter";

interface User {
  id: number;
  username: string;
  isPro: boolean;
  createdAt?: string;
}

export default function Account() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/user");
        if (!res.ok) {
          if (res.status === 401) {
            setError("Não autenticado. Faça login primeiro.");
            return;
          }
          throw new Error("Falha ao carregar dados do usuário");
        }
        const userData = await res.json();
        setUser(userData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro desconhecido");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">{error || "Erro ao carregar perfil"}</h2>
        <Link href="/dashboard">
          <button className="mt-4 px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-2xl font-bold transition-all">
            Voltar ao Dashboard
          </button>
        </Link>
      </div>
    );
  }

  const createdDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString("pt-BR") : "N/A";
  const daysActive = user.createdAt
    ? Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-display font-bold text-white mb-2">Minha Conta</h1>
          <p className="text-muted-foreground">Gerencie seu perfil e plano</p>
        </div>

        {/* Profile Card */}
        <div className="bg-card border border-white/10 rounded-2xl p-8 mb-6">
          <div className="flex items-start justify-between mb-8">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{user.username}</h2>
                  <p className="text-muted-foreground text-sm">ID: #{user.id}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Member Since */}
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-muted-foreground text-sm uppercase tracking-wider mb-2">Membro desde</p>
              <p className="text-lg font-bold text-white">{createdDate}</p>
              <p className="text-xs text-muted-foreground mt-1">{daysActive} dias ativo</p>
            </div>

            {/* Plan Status */}
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-muted-foreground text-sm uppercase tracking-wider mb-2">Status do Plano</p>
              <div className="flex items-center gap-2">
                <div
                  className={`w-3 h-3 rounded-full ${user.isPro ? "bg-green-500" : "bg-yellow-500"}`}
                />
                <p className="text-lg font-bold text-white">
                  {user.isPro ? "Plano Ativo" : "Plano Básico"}
                </p>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {user.isPro ? "Recursos premium desbloqueados" : "Upgrade para plano premium"}
              </p>
            </div>

            {/* Features */}
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <p className="text-muted-foreground text-sm uppercase tracking-wider mb-2">Recursos</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-white">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Análise IA ilimitada</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-white">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Até 20 cortes por vídeo</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Plan Details */}
        <div className="bg-card border border-white/10 rounded-2xl p-8">
          <h3 className="text-xl font-bold text-white mb-6">Detalhes do Plano Ativo</h3>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <p className="font-bold text-white">Limite de Projetos</p>
                <p className="text-sm text-muted-foreground">Processamentos simultâneos</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">Ilimitado</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <p className="font-bold text-white">Cortes por Vídeo</p>
                <p className="text-sm text-muted-foreground">Máximo de clips gerados</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">Até 20</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <p className="font-bold text-white">Qualidade de Processamento</p>
                <p className="text-sm text-muted-foreground">Resolução e framerate</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">Full HD</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <p className="font-bold text-white">Análise IA Avançada</p>
                <p className="text-sm text-muted-foreground">Detecção de momentos virais</p>
              </div>
              <div className="text-right">
                <Check className="w-6 h-6 text-green-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4">
          <Link href="/dashboard">
            <button className="flex-1 px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-2xl font-bold transition-all">
              Voltar ao Dashboard
            </button>
          </Link>
        </div>
      </main>
    </div>
  );
}
