import type { BottomSheetRef } from "heroui-native";
import { useIsFocused } from "expo-router";
import { useEffect, useRef } from "react";

type UseBottomSheetControllerOptions = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

/**
 * Bridges the declarative `isOpen` prop used by the screens with HeroUI's
 * native TrueSheet ref API. The sheet component mounts once and opens through
 * the ref, so it keeps native detents, keyboard, and dismissal behavior.
 */
export function useBottomSheetController({
  isOpen,
  onOpenChange,
}: UseBottomSheetControllerOptions) {
  const ref = useRef<BottomSheetRef>(null);
  const wasOpenRef = useRef(false);
  const isFirstRunRef = useRef(true);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        void ref.current?.dismiss();
      }

      wasOpenRef.current = false;
      return;
    }

    if (!isFocused) {
      return;
    }

    // The first present can happen before the screen has a window (for
    // example when a sheet is opened during mount). Later presents are
    // immediate because the screen is already on screen.
    const delay = isFirstRunRef.current ? 350 : 0;
    isFirstRunRef.current = false;

    const timeout = setTimeout(() => {
      if (ref.current) {
        wasOpenRef.current = true;
        void ref.current.present();
      }
    }, delay);

    return () => clearTimeout(timeout);
  }, [isFocused, isOpen]);

  return {
    ref,
    onDidDismiss: () => onOpenChange(false),
  };
}
