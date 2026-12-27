import {useTheme} from "../hooks/UseTheme.tsx";
import type {Themes} from "../utils/GlobalTypes.ts";
import {Moon, Shrub, Sun} from "lucide-react";
import React from "react";

export default function Settings() {
    const {toggleTheme, theme} = useTheme()

    const themes: { label: Themes, icon: React.ReactNode }[] = [
        {
            label: 'light',
            icon: <Sun/>
        },
        {
            label: 'dark',
            icon: <Moon/>
        },
        {
            label: 'forest',
            icon: <Shrub/>
        }
    ]

    return (
        <div className={"bg-bg h-full flex"}>
            <div className={"p-10 px-12"}>
                <p className={"text-text font-body"}>Themes</p>
                {
                    themes.map(t => (
                        <div className={"text-text flex cursor-pointer"}
                             style={{
                                 color: t.label === theme ? 'var(--success)' : 'var(--text)'
                             }}
                        >
                            {t.icon}
                            <p
                                key={t.label}
                                onClick={() => toggleTheme(t.label)}>

                                {t.label.toUpperCase()}
                            </p>
                        </div>
                    ))
                }
            </div>
        </div>
    )
}