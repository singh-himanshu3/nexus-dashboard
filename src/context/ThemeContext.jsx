import { createContext, useContext, useEffect, useState } from "react";
import { readStorage, writeStorage } from "../utils/storage";

const ThemeContext = createContext(null) ;

export function ThemeProvider({children}){
    const [isDark, setIsDark] = useState(() => {
      const save = readStorage("dashboard_theme") ;
      if(save) return save === "dark" ;
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false ;
    })

    useEffect(() => {
      // A failed write only costs theme persistence, so it must not break the
      // effect that applies the theme class below.
      writeStorage("dashboard_theme", isDark ? "dark" : "light");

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