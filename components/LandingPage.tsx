
import React from 'react';
import { Tv, MonitorPlay } from 'lucide-react';
import type { LandingPageProps } from '../types';

const LandingPage: React.FC<LandingPageProps> = ({ setMode }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-br from-slate-900 to-slate-950">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
          NEXUS STREAM
        </h1>
        <p className="text-slate-400 text-lg max-w-md mx-auto">
          Sistema de transmissão ao vivo gerenciado remotamente via Firebase.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* Card TV */}
        <button
          onClick={() => setMode('tv')}
          className="group relative p-8 rounded-2xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 transition-all hover:shadow-2xl hover:shadow-purple-500/20 text-left"
        >
          <div className="absolute top-4 right-4 bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 animate-pulse">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            AO VIVO
          </div>
          <Tv className="w-16 h-16 text-slate-600 group-hover:text-purple-400 mb-6 transition-colors" />
          <h2 className="text-2xl font-bold text-white mb-2">Assistir Canal</h2>
          <p className="text-slate-400">Visualizar a transmissão como espectador final. Sincronizado com a playlist.</p>
        </button>

        {/* Card Studio */}
        <button
          onClick={() => setMode('studio')}
          className="group relative p-8 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-500/50 transition-all hover:shadow-2xl hover:shadow-cyan-500/20 text-left"
        >
          <div className="absolute top-4 right-4 bg-slate-800 text-slate-400 px-3 py-1 rounded-full text-xs font-bold">
            ADMIN
          </div>
          <MonitorPlay className="w-16 h-16 text-slate-600 group-hover:text-cyan-400 mb-6 transition-colors" />
          <h2 className="text-2xl font-bold text-white mb-2">Estúdio de Controle</h2>
          <p className="text-slate-400">Adicionar vídeos, gerenciar playlist e controlar o que está passando.</p>
        </button>
      </div>
    </div>
  );
};

export default LandingPage;
