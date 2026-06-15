import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import fs from 'fs';

export default defineConfig(({ mode }) => {
  // Load standard Vite environment variables
  const env = loadEnv(mode, process.cwd(), '');

  // Try to safely load the local development firebase configuration
  let localFirebaseConfig: any = {};
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      localFirebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    }
  } catch (error) {
    console.warn('Could not read firebase-applet-config.json safely:', error);
  }

  const cleanFallback = (val: string | undefined): string => {
    if (!val || val.startsWith('YOUR_') || val === 'PLACEHOLDER') return '';
    return val;
  };

  const firebaseConfig = {
    apiKey: env.VITE_FIREBASE_API_KEY || cleanFallback(localFirebaseConfig.apiKey),
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || cleanFallback(localFirebaseConfig.authDomain),
    projectId: env.VITE_FIREBASE_PROJECT_ID || cleanFallback(localFirebaseConfig.projectId),
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || cleanFallback(localFirebaseConfig.storageBucket),
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || cleanFallback(localFirebaseConfig.messagingSenderId),
    appId: env.VITE_FIREBASE_APP_ID || cleanFallback(localFirebaseConfig.appId),
    firestoreDatabaseId: env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || cleanFallback(localFirebaseConfig.firestoreDatabaseId),
    measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || cleanFallback(localFirebaseConfig.measurementId),
  };

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    define: {
      __FIREBASE_CONFIG__: firebaseConfig,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
