import { useCallback } from "react";
import { router } from "expo-router";

export const useViewTransition = () => {
  return useCallback((path: string) => {
    if (typeof document !== "undefined" && "startViewTransition" in document) {
      // @ts-expect-error - experimental view transition API
      document.startViewTransition(() => router.push(path));
      return;
    }
    router.push(path);
  }, []);
};
