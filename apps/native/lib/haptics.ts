import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useSyncExternalStore } from "react";

const HAPTICS_STORAGE_KEY = "app_haptics_enabled";

let isEnabled = true;
let isHydrated = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function run(effect: () => Promise<unknown>) {
  if (!isEnabled) {
    return;
  }

  void effect().catch(() => {
    // Haptics are best effort; unsupported devices simply do nothing.
  });
}

export async function hydrateHapticsPreference() {
  if (isHydrated) {
    return;
  }

  isHydrated = true;

  try {
    const storedValue = await AsyncStorage.getItem(HAPTICS_STORAGE_KEY);
    if (storedValue !== null) {
      isEnabled = storedValue === "true";
      notify();
    }
  } catch {
    // Keep the default when storage is unavailable.
  }
}

export function setHapticsEnabled(nextValue: boolean) {
  isEnabled = nextValue;
  notify();
  void AsyncStorage.setItem(HAPTICS_STORAGE_KEY, String(nextValue)).catch(
    () => {
      // Persisting a preference is best effort.
    },
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return isEnabled;
}

export function useHapticsEnabled() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/**
 * Outcome-focused haptics. Keep these for results and snaps, not for every
 * tap. The preference is exposed in Account settings.
 */
export const haptics = {
  selection() {
    run(() => Haptics.selectionAsync());
  },
  impact(style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) {
    run(() => Haptics.impactAsync(style));
  },
  success() {
    run(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    );
  },
  warning() {
    run(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
    );
  },
  error() {
    run(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
    );
  },
};
