import {useTheme} from "../hooks/UseTheme.tsx";
import type {SettingsOptions, Themes} from "../utils/GlobalTypes.ts";
import {LampDesk, Moon, Shrub, Sun} from "lucide-react";
import React, {useState} from "react";
import LeftBarSettingsComponent from "../components/layout/LeftBarSettingsComponent.tsx";
import {useAuth} from "../hooks/UseAuth.tsx";

export default function Settings() {
    const {user} = useAuth()
    const [option, setOption] = useState<SettingsOptions>('account')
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
        },
        {
            label: 'office',
            icon: <LampDesk strokeWidth={1} />
        }
    ]

    return (
        <div className={"bg-bg h-full flex"}>
            <LeftBarSettingsComponent currentOption={option} setOption={setOption}/>
            <div className={"p-5"}>
                {
                    option == 'appearance' ? (
                        <>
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
                                            className={"text-text"}
                                            key={t.label}
                                            onClick={() => toggleTheme(t.label)}>

                                            {t.label.toUpperCase()}
                                        </p>
                                    </div>
                                ))
                            }
                        </>
                    ) : (
                        <>
                            <p className={"text-text font-body"}>Account</p>
                            {user?.username}
                        </>
                    )
                }
            </div>
        </div>
    )
}