import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.archix.studio",
  appName: "ARCHIX STUDIO",
  webDir: "dist/public",
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 450,
      backgroundColor: "#0e1115",
      androidSplashResourceName: "splash",
      showSpinner: false,
    },
  },
};

export default config;
