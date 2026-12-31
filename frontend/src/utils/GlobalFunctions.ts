import type {Role} from "./GlobalTypes.ts";

export const code = (prefix: string, n: number) => `${prefix}-${String(n).padStart(3, "0")}`;

export const formatDate = (iso?: string) =>
    iso
        ? new Date(iso).toLocaleString("en-GB", {day: "numeric", month: "long", hour: "numeric", minute: "2-digit"})
        : "";

export const formatDateYear = (iso?: string) =>
    iso
        ? new Date(iso).toLocaleString("en-GB", {weekday: "short", day: "2-digit", month: "long", year: "numeric"})
        : "";

export const highAuthority = (role: Role) => (role.toLowerCase() === "admin" || role.toLowerCase() === "owner");