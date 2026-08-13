import { createContext, useContext, useEffect, useState } from "react";
import { readString, writeString } from "../utils/storage";

const ThemeContext = createContext(null) ;
const STORAGE_KEY_THEME = "dashboard_theme";

export function ThemeProvider({children}){
    const [isDark, setIsDark] = useState(() => {
      const save = readString(STORAGE_KEY_THEME, "") ;
      if(save) return save === "dark" ;
      return window.matchMedia("(prefers-color-scheme: dark)").matches ;
    })

    useEffect(() => {
      writeString(STORAGE_KEY_THEME, isDark ? "dark" : "light");

      if(isDark){
        document.documentElement.classList.add("dark") ;
      }else{
        document.documentElement.classList.remove("dark") ;
      }
    },[isDark])

    const toggleTheme = () => setIsDark(prev => !prev) ;

    return(
      <ThemeContext.Provider value={{isDark, toggleTheme}}>
          {children}
      </ThemeContext.Provider>
    )
}

export function useTheme(){
  const context = useContext(ThemeContext) ;
  if(!context) throw new Error("Check Whether You provide Theme context in app")
  return context ;
}