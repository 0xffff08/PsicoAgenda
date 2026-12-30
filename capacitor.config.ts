import type { CapacitorConfig } from '@capacitor/cli';

// This Next.js app uses server-side rendering, so Capacitor loads the deployed HTTPS site.
const config: CapacitorConfig = {
  appId: 'br.com.psicoagenda.app',
  appName: 'PsicoAgenda',
  webDir: 'out',
  server: {
    url: process.env.CAPACITOR_SERVER_URL || 'https://psicoagenda.vercel.app',
    cleartext: false,
  },
};
export default config;
