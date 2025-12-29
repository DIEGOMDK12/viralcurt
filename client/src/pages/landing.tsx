import { Link } from "wouter";
import { ShinyButton } from "@/components/ui/shiny-button";
import { Navbar } from "@/components/layout/navbar";
import { motion } from "framer-motion";
import { Sparkles, Zap, TrendingUp, Play } from "lucide-react";

export default function Landing() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <Navbar />

      <main className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl mx-auto text-center"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-white/80">Inteligência Artificial de Ponta</span>
          </motion.div>

          <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-display font-bold text-white mb-6 leading-tight">
            Transforme Vídeos Longos em <br />
            <span className="text-gradient">Cortes Virais</span> em Segundos
          </motion.h1>

          <motion.p variants={itemVariants} className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Nossa IA analisa seu conteúdo, encontra os momentos de maior engajamento e cria cortes prontos para TikTok, Reels e Shorts.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth">
              <ShinyButton>Começar Agora Grátis</ShinyButton>
            </Link>
            <a href="#how-it-works" className="text-muted-foreground hover:text-white transition-colors text-sm font-medium px-6 py-3">
              Ver como funciona
            </a>
          </motion.div>

          {/* Hero Visual Mockup */}
          <motion.div 
            variants={itemVariants}
            className="mt-20 relative mx-auto max-w-5xl"
          >
            <div className="glass-card rounded-2xl border border-white/10 p-2 shadow-2xl">
              <div className="aspect-video bg-black/50 rounded-xl overflow-hidden relative group cursor-pointer">
                {/* Unsplash Image: Modern abstract digital waves, purple and blue tones */}
                {/* <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop" alt="Dashboard Preview" className="w-full h-full object-cover opacity-80" /> */}
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:scale-110 transition-transform duration-300">
                    <Play className="w-8 h-8 text-white fill-white ml-1" />
                  </div>
                </div>
                
                {/* Floating UI Elements */}
                <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                  <div className="flex gap-4">
                    <div className="bg-black/80 backdrop-blur-md p-4 rounded-xl border border-white/10">
                      <div className="text-xs text-muted-foreground mb-1">Viral Score</div>
                      <div className="text-2xl font-bold text-green-400">98/100</div>
                    </div>
                    <div className="bg-black/80 backdrop-blur-md p-4 rounded-xl border border-white/10">
                      <div className="text-xs text-muted-foreground mb-1">Cortes Gerados</div>
                      <div className="text-2xl font-bold text-white">12</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <div id="how-it-works" className="mt-32 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Zap,
              title: "Detecção Automática",
              desc: "IA identifica ganchos, risadas e momentos de alta tensão."
            },
            {
              icon: TrendingUp,
              title: "Previsão de Viralidade",
              desc: "Score baseado em milhões de vídeos virais analisados."
            },
            {
              icon: Play,
              title: "Exportação Instantânea",
              desc: "Baixe em formato vertical (9:16) com legendas automáticas."
            }
          ].map((feature, i) => (
            <div key={i} className="glass-card p-8 rounded-2xl hover:bg-white/5 transition-colors">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
