import React, { useState, useEffect } from 'react';
import * as firebaseAuth from 'firebase/auth';
import { auth, initialAuthToken, initError } from './services/firebase';
import LandingPage from './components/LandingPage';
import StudioMode from './components/StudioMode';
import TVMode from './components/TVMode';
import { Radio, AlertCircle, WifiOff } from 'lucide-react';
import type { AppMode } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<any | null>(null);
  const [mode, setMode] = useState<AppMode>('landing');
  const [authInitialized, setAuthInitialized] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(false);

  useEffect(() => {
    // Prevent infinite loop: If we have already decided to be in guest mode, do not try to auth again.
    if (isGuestMode) return;

    // If firebase auth service itself failed to initialize (e.g. bad config syntax), don't proceed.
    if (!auth) {
        if (!initError) {
             // If auth is null but no error, it might be a weird init state. Fallback to guest.
             console.warn("Auth service not initialized. Falling back to guest.");
             setUser({ uid: 'guest-offline', isAnonymous: true });
             setIsGuestMode(true);
             setAuthInitialized(true);
        }
        return;
    }

    const { onAuthStateChanged, signInAnonymously, signInWithCustomToken } = firebaseAuth as any;

    const initAuth = async () => {
      try {
        if (initialAuthToken) {
          await signInWithCustomToken(auth, initialAuthToken);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error: any) {
        // Downgraded to warn to prevent alarming the user for expected fallback behavior
        console.warn("Authentication failed, switching to guest mode:", error.message);
        
        const guestUid = 'guest-' + Math.random().toString(36).substr(2, 9);
        
        setUser({ uid: guestUid, isAnonymous: true });
        setIsGuestMode(true);
        setAuthInitialized(true);
      }
    };

    initAuth();
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser: any) => {
      // Only update if we aren't already in forced guest mode due to an error
      if (!isGuestMode) {
        setUser(currentUser);
        setAuthInitialized(true);
      }
    });
    
    return () => unsubscribe();
  }, [isGuestMode]);

  if (initError) {
    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-4">
            <div className="bg-slate-800 p-8 rounded-lg border border-red-500/50 max-w-lg text-center shadow-2xl shadow-red-500/20">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <h1 className="text-2xl font-bold mb-2 text-red-300">System Error</h1>
                <p className="text-slate-400 mb-4">Could not connect to required services.</p>
                <pre className="text-xs text-left bg-slate-900 p-3 rounded overflow-x-auto text-red-300 font-mono">
                    {initError.message}
                </pre>
            </div>
        </div>
    );
  }

  if (!authInitialized) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <Radio className="w-12 h-12 text-purple-500" />
          <p>Conectando ao Satélite...</p>
        </div>
      </div>
    );
  }

  // Fallback: If initialization finished but no user exists (and not in guest mode), show error.
  if (!user && !isGuestMode) {
    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white p-4">
            <div className="bg-slate-800 p-8 rounded-lg border border-red-500/50 max-w-lg text-center">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-red-300">Authentication Failed</h1>
                <p className="text-slate-400">Could not sign in. Please refresh.</p>
            </div>
        </div>
    );
  }

  const renderContent = () => {
    switch (mode) {
      case 'studio':
        return <StudioMode user={user} goBack={() => setMode('landing')} />;
      case 'tv':
        return <TVMode user={user} goBack={() => setMode('landing')} />;
      case 'landing':
      default:
        return <LandingPage setMode={setMode} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-purple-500 selection:text-white relative">
      {isGuestMode && (
         <div className="fixed top-0 left-0 right-0 bg-orange-500/10 border-b border-orange-500/20 text-orange-200 text-xs py-1 px-2 text-center backdrop-blur-sm z-[100] flex items-center justify-center gap-2">
            <WifiOff className="w-3 h-3" /> Modo Offline / Convidado (Autenticação indisponível)
         </div>
      )}
      {renderContent()}
    </div>
  );
};

export default App;