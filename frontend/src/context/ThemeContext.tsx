import {type ReactNode, useEffect, useState} from "react";
import type {Themes} from "../utils/GlobalTypes.ts";
import {ThemeContext} from "../hooks/UseTheme.tsx";

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<Themes>(() => {
        const saved = localStorage.getItem("theme") as Themes | null;
        if (saved === "light" || saved === "dark" || saved === "forest" || saved === "office")
            return saved;
        return window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark" : "light"
    })

    useEffect(() => {
        const root = document.documentElement
        root.setAttribute("data-theme", theme)
        if (theme === "dark") {
            root.classList.add("dark")
        } else if (theme === "light") {
            root.removeAttribute("data-theme")
            root.classList.remove("dark")
        } else if (theme === "forest") {
            root.classList.remove("dark")
            root.classList.add("forest")
        } else {
            root.classList.remove("dark")
            root.classList.add("office")
        }
        localStorage.setItem("theme", theme)
    }, [theme]);

    const toggleTheme = (theme: Themes) => setTheme(theme)

    return <ThemeContext.Provider value={{theme, setTheme, toggleTheme}}>
        {children}
    </ThemeContext.Provider>

}