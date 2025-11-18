
import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  MonitorPlay,
  Link as LinkIcon,
  ListVideo,
  AlertCircle,
  Copy,
} from 'lucide-react';
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, appId } from '../services/firebase';
import type { StudioModeProps, Video } from '../types';

const StudioMode: React.FC<StudioModeProps> = ({ user, goBack }) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [playlist, setPlaylist] = useState<Video[]>([]);
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !db) {
      if (!db) setError("Database connection not available.");
      return;
    }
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
      console.error("Erro ao buscar playlist:", err);
      setError("Erro de permissão ou conexão.");
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !db) return;
    setLoading(true);
    setError('');

    let type: 'mp4' | 'youtube' = 'mp4';
    let finalUrl = url;
    let finalTitle = title || 'Vídeo sem título';

    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      type = 'youtube';
      const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
      finalUrl = videoId || '';
    }

    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'channel_playlist'), {
        url: finalUrl,
        title: finalTitle,
        type: type,
        createdAt: serverTimestamp(),
        addedBy: user.uid,
      });
      setUrl('');
      setTitle('');
    } catch (err) {
      console.error(err);
      setError('Falha ao adicionar vídeo.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    if (window.confirm('Tem certeza que deseja remover este vídeo da grade?')) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'channel_playlist', id));
    }
  };

  const handleCopy = () => {
    const urlToCopy = window.location.href;
    navigator.clipboard.writeText(urlToCopy).then(() => {
        setCopyStatus('Copiado!');
        setTimeout(() => setCopyStatus(null), 2000);
    }).catch(err => {
        console.error('Falha ao copiar:', err);
        setCopyStatus('Erro ao copiar.');
        setTimeout(() => setCopyStatus(null), 2000);
    });
  };

  const shareLink = window.location.href;

  return (
    <div className="flex flex-col h-screen bg-slate-950">
      <header className="bg-slate-900 border-b border-slate-800 p-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={goBack} className="text-slate-400 hover:text-white text-sm font-medium">
            ← Voltar
          </button>
          <div className="h-6 w-px bg-slate-700 mx-2"></div>
          <h1 className="text-cyan-400 font-bold text-lg flex items-center gap-2">
            <MonitorPlay className="w-5 h-5" /> Estúdio de Controle
          </h1>
        </div>
        <div className="text-xs text-slate-500 font-mono">
          ID: {appId.substring(0, 8)}...
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        <div className="w-full md:w-1/3 p-6 border-r border-slate-800 bg-slate-900/50 flex flex-col gap-6 overflow-y-auto">
          <section>
            <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyan-400" /> Adicionar Conteúdo
            </h2>
            <form onSubmit={handleAddVideo} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Título do Vídeo</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Show Ao Vivo 2024" className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-cyan-500 transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">URL do Vídeo (MP4 ou YouTube)</label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-cyan-500 transition-colors" required />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Suporta links diretos .mp4 ou links do YouTube.</p>
              </div>
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> {error}
                </div>
              )}
              <button type="submit" disabled={loading} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2">
                {loading ? 'Enviando...' : 'Adicionar à Fila'}
              </button>
            </form>
          </section>
          <section className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
            <h3 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-2">
              <LinkIcon className="w-4 h-4 text-purple-400" /> Link do Canal
            </h3>
            <p className="text-xs text-slate-400 mb-3">Compartilhe o link abaixo para que outros usuários possam assistir a este canal.</p>
            <div className="flex items-center space-x-2">
              <input type="text" readOnly value={shareLink} className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 truncate focus:outline-none" />
              <button onClick={handleCopy} className={`p-2 rounded-lg transition-colors flex items-center justify-center ${copyStatus === 'Copiado!' ? 'bg-green-500 text-white' : 'bg-purple-600 hover:bg-purple-500 text-white'}`} title="Copiar link">
                {copyStatus ? copyStatus : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </section>
        </div>
        <div className="flex-1 p-6 overflow-y-auto bg-slate-950">
          <h2 className="text-white font-semibold mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2"><ListVideo className="w-4 h-4 text-purple-400" /> Playlist Ativa ({playlist.length})</span>
          </h2>
          {playlist.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-600 border-2 border-dashed border-slate-800 rounded-xl">
              <ListVideo className="w-12 h-12 mb-2" />
              <p>A playlist está vazia.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {playlist.map((video, index) => (
                <div key={video.id} className="flex items-center gap-4 p-3 bg-slate-900 rounded-lg border border-slate-800 hover:border-slate-700 group transition-all">
                  <div className="text-slate-500 font-mono text-sm w-6 text-center">{index + 1}</div>
                  <div className="w-12 h-8 bg-slate-800 rounded flex items-center justify-center overflow-hidden">
                    {video.type === 'youtube' ? (<img src={`https://img.youtube.com/vi/${video.url}/default.jpg`} alt={video.title} className="w-full h-full object-cover opacity-70" />) : (<div className="text-xs font-bold text-slate-600">MP4</div>)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-slate-200 font-medium truncate">{video.title}</h3>
                    <p className="text-xs text-slate-500 truncate">{video.type === 'youtube' ? 'YouTube' : 'Arquivo Direto'}</p>
                  </div>
                  <button onClick={() => handleDelete(video.id)} className="p-2 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors opacity-0 group-hover:opacity-100" title="Remover da playlist">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudioMode;