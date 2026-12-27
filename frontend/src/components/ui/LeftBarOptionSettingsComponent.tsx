import type {listBarSettingsOptions, SettingsOptions} from "../../utils/GlobalTypes.ts";
import type {Dispatch, SetStateAction} from "react";

export default function LeftBarOptionSettingsComponent(
    {
        option,
        currentOption,
        setOption
    }: {
        option: listBarSettingsOptions,
        currentOption: SettingsOptions,
        setOption: Dispatch<SetStateAction<SettingsOptions>>
    }) {
    const baseClasses = "w-full px-3 py-2 rounded font-body text-sm transition-colors flex items-center gap-3 overflow-hidden";

    const content = (
        <>
            <span className="shrink-0">{option.icon}</span>
            <span className="whitespace-nowrap">
                {option.label}
            </span>
        </>
    );

    return (
        <button
            type="button"
            className={`${baseClasses} ${
                currentOption == option.id ? "bg-primary text-on-primary font-medium"
                    : "text-text hover:bg-surface-2"
            } cursor-pointer`}
            onClick={() => setOption(option.id)}>
            {content}
        </button>
    );
}