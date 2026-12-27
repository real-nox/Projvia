import {Palette, User} from "lucide-react";
import LeftBarOptionSettingsComponent from "../ui/LeftBarOptionSettingsComponent.tsx";
import type {Dispatch, SetStateAction} from "react";
import type {listBarSettingsOptions, SettingsOptions} from "../../utils/GlobalTypes.ts";

export default function LeftBarSettingsComponent({currentOption, setOption}: {currentOption: SettingsOptions, setOption: Dispatch<SetStateAction<SettingsOptions>>}) {
    const RoleOption: listBarSettingsOptions[] = [
        {
            id: "account",
            label: "Account",
            icon: <User />
        },
        {
            id: "appearance",
            label: "Appearance",
            icon: <Palette />
        }
    ]

    return (
        <aside
            className="group bg-surface w-56 h-full border-r border-border p-3 flex flex-col gap-1.5 overflow-hidden">
            {
                RoleOption.map((item) => (
                    <LeftBarOptionSettingsComponent option={item} currentOption={currentOption} setOption={setOption}/>
                ))
            }
        </aside>
    )
}