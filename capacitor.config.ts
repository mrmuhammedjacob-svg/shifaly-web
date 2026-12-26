import type { CapacitorConfig } from '@capacitor/cli';

// Wraps the built site (dist/) as an Android or iOS app. See README for the build steps.
const config: CapacitorConfig = {
  appId: 'org.justmuslim.shifaly.web',
  appName: 'Shifaly',
  webDir: 'dist',
  backgroundColor: '#061A1E',
  android: { allowMixedContent: false },
};

export default config;
