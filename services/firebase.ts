import { initializeApp, FirebaseApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

let app: FirebaseApp | null = null;
let auth: any = null;
let db: Firestore | null = null;
let initError: Error | null = null;

// --- CONFIGURAÇÃO DO FIREBASE ---
// SUBSTITUA OS VALORES ABAIXO PELAS CHAVES DO SEU PROJETO
// Você encontra essas chaves em: Configurações do Projeto -> Geral -> Seus aplicativos
const firebaseConfig = {
  apiKey: "AIzaSyCH2wk6V7hDzVsZEaepX-m-2DciMYaHAGs",
  authDomain: "banco-dados-tv.firebaseapp.com",
  projectId: "banco-dados-tv",
  storageBucket: "banco-dados-tv.firebasestorage.app",
  messagingSenderId: "295405312917",
  appId: "1:295405312917:web:a802d2cbb9ca4946b4349c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
  let firebaseConfig: any = { ...fallbackConfig };
  
  // Check if the environment has injected a specific config (Used mostly in hosted environments)
  const envConfigString = (typeof window !== 'undefined' && window.__firebase_config) ? window.__firebase_config : '{}';
  
  // If env config exists, use it. Otherwise, use fallbackConfig.
  if (envConfigString && envConfigString !== '{}') {
    try {
        const parsedConfig = JSON.parse(envConfigString);
        if (parsedConfig && typeof parsedConfig === 'object') {
            Object.keys(parsedConfig).forEach((key) => {
                if (parsedConfig[key]) {
                    firebaseConfig[key] = parsedConfig[key];
                }
            });
        }
    } catch (e) {
        console.warn("Failed to parse injected Firebase config, utilizing fallback.", e);
    }
  }

  // Validação básica para evitar crash se o usuário esqueceu de configurar
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey === "SUA_API_KEY_AQUI") {
     console.warn("Aviso: Configuração do Firebase parece ser o padrão/exemplo. O login pode falhar.");
     // Não lançamos erro aqui para permitir que o 'Guest Mode' do App.tsx assuma o controle se a auth falhar
  }

  app = initializeApp(firebaseConfig);
  
  const { getAuth } = firebaseAuth as any;
  if (getAuth) {
    auth = getAuth(app);
  }
  
  db = getFirestore(app);
} catch (e) {
  console.error("Firebase initialization failed:", e);
  initError = e instanceof Error ? e : new Error(String(e || 'An unknown error occurred.'));
}

const appId = (typeof window !== 'undefined' && window.__app_id) ? window.__app_id : 'default-app-id';
const initialAuthToken = (typeof window !== 'undefined' && window.__initial_auth_token) ? window.__initial_auth_token : null;

export { app, auth, db, appId, initialAuthToken, initError };