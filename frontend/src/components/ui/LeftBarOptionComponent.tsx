import {NavLink} from "react-router-dom";
import type {listBarOptions} from "../../utils/GlobalTypes.ts";

export default function LeftBarOptionComponent({option}: {option: listBarOptions}) {
    return (
        <NavLink
            key={option.id}
            to={option.to}
            className={({isActive}) =>
                `w-full px-3 py-2 rounded font-body text-sm transition-colors flex items-center gap-3 overflow-hidden ${
                    isActive
                        ? "bg-primary text-on-primary font-medium"
                        : "text-text hover:bg-surface-2"
                }`}>
            <span className="shrink-0">{option.icon}</span>
            <span
                className="whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {option.label}
            </span>
        </NavLink>
    )
}