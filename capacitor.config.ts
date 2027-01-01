import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ly.tarasol.mobile',
  appName: 'تراسل',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
    backgroundColor: '#1B355A'
  },
  ios: {
    contentInset: 'always',
    backgroundColor: '#1B355A'
  }
};

export default config;
