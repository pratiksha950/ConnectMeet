import { useContext } from "react";
import { ThemeContext } from "./themeContext.js";

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useAppTheme must be used within ThemeProvider");
  }
  return context;
}
