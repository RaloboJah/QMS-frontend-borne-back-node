import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiClient } from "../api/apiClient";

interface ThemeColors {
  primaryColor: string;
  secondaryColor: string;
}

interface ThemeContextType {
  colors: ThemeColors;
  updateColors: (colors: ThemeColors) => Promise<{ success: boolean; error?: string }>;
  applyColorsLocally: (colors: ThemeColors) => void;
  loading: boolean;
}

const DEFAULT_COLORS: ThemeColors = {
  primaryColor: "#8b5cf6",
  secondaryColor: "#d4145a",
};

const ThemeContext = createContext<ThemeContextType>({
  colors: DEFAULT_COLORS,
  updateColors: async () => ({ success: false }),
  applyColorsLocally: () => { },
  loading: true,
});

export const useTheme = () => useContext(ThemeContext);


function setCSSVariables(colors: ThemeColors) {
  const root = document.documentElement;
  root.style.setProperty("--primary-color", colors.primaryColor);
  root.style.setProperty("--secondary-color", colors.secondaryColor);


  root.style.setProperty("--primary-color-rgb", hexToRgb(colors.primaryColor));
  root.style.setProperty("--secondary-color-rgb", hexToRgb(colors.secondaryColor));
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return "139, 92, 246";
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [colors, setColors] = useState<ThemeColors>(DEFAULT_COLORS);
  const [loading, setLoading] = useState(true);

  const fetchColors = useCallback(async (slug?: string) => {
    if (!slug) {
        setCSSVariables(DEFAULT_COLORS);
        setLoading(false);
        return;
    }
    try {
      const data = await apiClient.get(`/public/kiosk/resolve/${slug}`);
      if (data && data.theme) {
        const newColors = {
            primaryColor: data.theme.primary_color,
            secondaryColor: data.theme.secondary_color
        };
        setColors(newColors);
        setCSSVariables(newColors);
      }
    } catch (err) {
      console.error("Exception thème:", err);
      setCSSVariables(DEFAULT_COLORS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Le chargement initial se fera via KioskPage qui appellera applyColorsLocally
    setLoading(false);
  }, []);


  const applyColorsLocally = useCallback((newColors: ThemeColors) => {
    setColors(newColors);
    setCSSVariables(newColors);
  }, []);


  const updateColors = useCallback(async (newColors: ThemeColors): Promise<{ success: boolean; error?: string }> => {
    // Cette fonction sera implémentée si on veut permettre à la borne de changer ses couleurs
    // Pour l'instant, on se contente de l'application locale
    setColors(newColors);
    setCSSVariables(newColors);
    return { success: true };
  }, []);

  return (
    <ThemeContext.Provider value={{ colors, updateColors, applyColorsLocally, loading }}>
      {children}
    </ThemeContext.Provider>
  );
};
