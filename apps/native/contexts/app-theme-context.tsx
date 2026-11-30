import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Uniwind, useUniwind } from "uniwind";
import AsyncStorage from "@react-native-async-storage/async-storage";

type ColorThemeName =
  | "light"
  | "dark"
  | "lavender-light"
  | "lavender-dark"
  | "mint-light"
  | "mint-dark"
  | "sky-light"
  | "sky-dark";

export type ThemeName = ColorThemeName | "system";

const THEME_STORAGE_KEY = "@app_theme";

const colorThemes: ThemeName[] = [
  "system",
  "light",
  "dark",
  "lavender-light",
  "lavender-dark",
  "mint-light",
  "mint-dark",
  "sky-light",
  "sky-dark",
];

function isThemeName(value: string | null): value is ThemeName {
  return value !== null && colorThemes.includes(value as ThemeName);
}

interface AppThemeContextType {
  /** Theme preference, including "system". */
  currentTheme: ThemeName;
  /** Resolved light/dark theme after applying the system preference. */
  resolvedTheme: "light" | "dark";
  isLight: boolean;
  isDark: boolean;
  isSystemTheme: boolean;
  setTheme: (theme: ThemeName) => Promise<void>;
  toggleTheme: () => Promise<void>;
  isThemeLoaded: boolean;
}

const AppThemeContext = createContext<AppThemeContextType | undefined>(
  undefined,
);

export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { theme } = useUniwind();
  const [preference, setPreference] = useState<ThemeName>("system");
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    const loadSavedTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        const nextTheme = isThemeName(savedTheme) ? savedTheme : "system";
        Uniwind.setTheme(nextTheme);
        setPreference(nextTheme);
      } catch {
        Uniwind.setTheme("system");
        setPreference("system");
      } finally {
        setIsThemeLoaded(true);
      }
    };

    void loadSavedTheme();
  }, []);

  const resolvedTheme: "light" | "dark" =
    theme === "light" || theme.endsWith("-light") ? "light" : "dark";
  const isLight = resolvedTheme === "light";
  const isDark = !isLight;

  const setTheme = async (newTheme: ThemeName) => {
    try {
      Uniwind.setTheme(newTheme);
      setPreference(newTheme);
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (error) {
      console.log("Error saving theme:", error);
    }
  };

  const toggleTheme = async () => {
    const nextTheme: ThemeName = isLight ? "dark" : "light";
    await setTheme(nextTheme);
  };

  const value = useMemo(
    () => ({
      currentTheme: preference,
      resolvedTheme,
      isLight,
      isDark,
      isSystemTheme: preference === "system",
      setTheme,
      toggleTheme,
      isThemeLoaded,
    }),
    [preference, resolvedTheme, isLight, isDark, isThemeLoaded],
  );

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const context = useContext(AppThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return context;
};
