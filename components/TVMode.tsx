
import React, { useState, useEffect, useRef } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { SkipForward, Settings, Check } from 'lucide-react';
import { db, appId } from '../services/firebase';
import type { TVModeProps, Video } from '../types';

type VideoQuality = 'auto' | '1080' | '720' | '480';

const TVMode: React.FC<TVModeProps> = ({ user, goBack }) => {
  const [playlist, setPlaylist] = useState<Video[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [quality, setQuality] = useState<VideoQuality>('auto');
  const [showSettings, setShowSettings] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!user || !db) return;
    
    const q = query(
      collection(db, 'artifacts', appId, 'public', 'data', 'channel_playlist'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const videos = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Video[];
      setPlaylist(videos);
    }, (err) => {
      console.error("Failed to fetch playlist:", err);
    });
    return () => unsubscribe();
  }, [user]);

  const handleVideoEnd = () => {
    setCurrentVideoIndex((prev) => (prev < playlist.length - 1 ? prev + 1 : 0));
  };

  const getYouTubeUrl = (videoId: string) => {
    let params = `autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&rel=0&enablejsapi=1&iv_load_policy=3&modestbranding=1`;
    
    // Append quality parameter (Note: YouTube API treats this as a suggestion)
    if (quality === '1080') params += '&vq=hd1080';
    else if (quality === '720') params += '&vq=hd720';
    else if (quality === '480') params += '&vq=large';
    
    return `https://www.youtube.com/embed/${videoId}?${params}`;
  };

  const handleQualityChange = (newQuality: VideoQuality) => {
    setQuality(newQuality);
    setShowSettings(false);
  };

  const currentVideo = playlist[currentVideoIndex];

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-black">
      <div className="flex-1 relative flex items-center justify-center bg-slate-900 overflow-hidden group/player">
        <div className="absolute top-0 left-0 right-0 z-50 p-4 bg-gradient-to-b from-black/80 to-transparent pointer-events-none flex justify-between items-start">
            <div className="pointer-events-auto">
                <button onClick={goBack} className="text-white/50 hover:text-white text-xs font-bold uppercase tracking-widest mb-2 backdrop-blur-sm bg-black/20 px-3 py-1 rounded-full border border-white/10">Sair do Canal</button>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-600 rounded flex items-center justify-center font-bold text-white text-xl shadow-[0_0_15px_rgba(168,85,247,0.5)]">N</div>
                    <div>
                        <h1 className="text-white font-bold text-lg leading-none shadow-black drop-shadow-md">NEXUS TV</h1>
                        <p className="text-purple-300 text-xs font-medium flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span> AO VIVO
                        </p>
                    </div>
                </div>
            </div>
        </div>

        {playlist.length === 0 ? (
          <div className="text-center p-8 max-w-md">
            <div className="w-20 h-20 border-4 border-slate-700 border-t-purple-500 rounded-full animate-spin mx-auto mb-6"></div>
            <h2 className="text-2xl font-bold text-slate-400 mb-2">Aguardando Sinal...</h2>
            <p className="text-slate-600">Nenhum vídeo na programação. Use o Estúdio para adicionar conteúdo.</p>
          </div>
        ) : (
          <div className="w-full h-full aspect-video relative bg-black">
            {currentVideo?.type === 'youtube' ? (
              <iframe 
                key={`${currentVideo.id}-${quality}`} // Key change forces reload on quality change
                width="100%" 
                height="100%" 
                src={getYouTubeUrl(currentVideo.url)} 
                title={currentVideo.title} 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen 
                className="w-full h-full object-contain pointer-events-none" // Disable direct interaction to force using our UI
              ></iframe>
            ) : (
              <video ref={videoRef} src={currentVideo?.url} className="w-full h-full object-contain" autoPlay controls={false} muted={isMuted} onEnded={handleVideoEnd} />
            )}

            {/* Controls Overlay */}
            <div className="absolute inset-0 pointer-events-none group-hover/player:bg-black/20 transition-colors">
                {/* Bottom Controls */}
                <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between pointer-events-auto opacity-0 group-hover/player:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/90 to-transparent">
                    
                    {/* Audio Control */}
                    <div>
                         {isMuted ? (
                            <button onClick={() => setIsMuted(false)} className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-full font-bold shadow-lg flex items-center gap-2">
                                Ativar Som
                            </button>
                        ) : (
                            <button onClick={() => setIsMuted(true)} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full font-medium backdrop-blur-sm border border-white/10">
                                Silenciar
                            </button>
                        )}
                    </div>

                    {/* Right Side Controls */}
                    <div className="flex items-center gap-3">
                        {/* Quality Settings */}
                        <div className="relative">
                            <button 
                                onClick={() => setShowSettings(!showSettings)} 
                                className={`p-3 rounded-full backdrop-blur border transition-all ${showSettings ? 'bg-white text-slate-900 border-white' : 'bg-slate-900/80 hover:bg-slate-800 text-white border-white/10'}`}
                                title="Qualidade"
                            >
                                <Settings className="w-6 h-6" />
                            </button>
                            
                            {showSettings && (
                                <div className="absolute bottom-full right-0 mb-3 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
                                    <div className="p-3 border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                        Qualidade de Vídeo
                                    </div>
                                    <div className="flex flex-col">
                                        {[
                                            { id: 'auto', label: 'Automático' },
                                            { id: '1080', label: '1080p Full HD' },
                                            { id: '720', label: '720p HD' },
                                            { id: '480', label: '480p SD' }
                                        ].map((opt) => (
                                            <button
                                                key={opt.id}
                                                onClick={() => handleQualityChange(opt.id as VideoQuality)}
                                                className="px-4 py-3 text-left text-sm text-slate-200 hover:bg-slate-800 flex items-center justify-between transition-colors"
                                            >
                                                <span>{opt.label}</span>
                                                {quality === opt.id && <Check className="w-4 h-4 text-purple-400" />}
                                            </button>
                                        ))}
                                    </div>
                                    {currentVideo.type !== 'youtube' && (
                                        <div className="p-2 text-[10px] text-slate-500 bg-slate-950 text-center">
                                            Opção disponível apenas para YouTube
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <button onClick={handleVideoEnd} className="bg-slate-900/80 hover:bg-purple-600 text-white p-3 rounded-full backdrop-blur border border-white/10 transition-all" title="Próximo Programa">
                            <SkipForward className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </div>
            
          </div>
        )}
      </div>

      <div className="hidden lg:flex w-80 bg-slate-950 border-l border-slate-900 flex-col">
        <div className="p-4 border-b border-slate-900 bg-slate-900/50 shrink-0">
          <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">A Seguir</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {playlist.map((vid, idx) => {
            const isPlaying = idx === currentVideoIndex;
            const isPast = idx < currentVideoIndex;
            return (
              <div key={vid.id} onClick={() => setCurrentVideoIndex(idx)} className={`p-3 rounded-lg flex items-start gap-3 cursor-pointer transition-colors ${isPlaying ? 'bg-slate-800 border-l-4 border-purple-500' : 'hover:bg-slate-900 border-l-4 border-transparent'} ${isPast ? 'opacity-50' : 'opacity-100'}`}>
                <div className="mt-1">
                  {isPlaying ? (<div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />) : (<div className="text-slate-600 text-xs font-mono">{(idx + 1).toString().padStart(2, '0')}</div>)}
                </div>
                <div className="min-w-0">
                  <h4 className={`text-sm font-medium truncate ${isPlaying ? 'text-purple-300' : 'text-slate-300'}`}>{vid.title}</h4>
                  <p className="text-xs text-slate-500 truncate">{vid.type === 'youtube' ? 'YouTube' : 'Vídeo'}</p>
                </div>
              </div>
            );
          })}
          {playlist.length === 0 && (<div className="text-slate-600 text-xs text-center p-4 italic">Sem programação futura.</div>)}
        </div>
      </div>
    </div>
  );
};

export default TVMode;
