import * as SplashScreen from "expo-splash-screen";

let isPrevented = false;

/**
 * Keep the native splash visible until the first interactive frame is ready.
 * Call this at module scope of the root layout so it runs before the first
 * render. The splash is hidden from the root layout once auth and theme
 * bootstrap finish.
 */
export function preventSplashAutoHide() {
  if (isPrevented) {
    return;
  }

  isPrevented = true;
  void SplashScreen.preventAutoHideAsync().catch(() => {
    // The splash may already be hidden (for example during fast refresh).
  });
  SplashScreen.setOptions({ fade: true, duration: 200 });
}

export function hideSplash() {
  void SplashScreen.hideAsync().catch(() => {
    // Hiding twice is harmless.
  });
}
