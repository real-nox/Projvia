import { NavLink } from "react-router-dom";
import type { listBarOptions } from "../../utils/GlobalTypes.ts";

export default function LeftBarOptionComponent({ option, openModal }: { option: listBarOptions, openModal?: () => void }) {
    const baseClasses = "w-full px-3 py-2 rounded font-body text-sm transition-colors flex items-center gap-3 overflow-hidden";

    const content = (
        <>
            <span className="shrink-0">{option.icon}</span>
            <span className="whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {option.label}
            </span>
        </>
    );

    if (openModal) {
        return (
            <button
                type="button"
                onClick={openModal}
                className={`${baseClasses} text-text hover:bg-surface-2 cursor-pointer`}>
                {content}
            </button>
        );
    }

    return (
        <NavLink
            to={option.to}
            className={({ isActive }) =>
                `${baseClasses} ${
                    isActive
                        ? "bg-primary text-on-primary font-medium"
                        : "text-text hover:bg-surface-2"
                }`}>
            {content}
        </NavLink>
    );
}