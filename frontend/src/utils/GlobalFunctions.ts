export const code = (prefix: string, n: number) => `${prefix}-${String(n).padStart(3, "0")}`;

export const formatDate = (iso?: string) =>
    iso
        ? new Date(iso).toLocaleString("en-GB", {day: "numeric", month: "long", hour: "numeric", minute: "2-digit"})
        : "";