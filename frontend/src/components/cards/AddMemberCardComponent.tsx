import {type FormEvent, useState} from "react";
import type {Role, UserOrganizations} from "../../utils/GlobalTypes.ts";
import LineComponent from "../layout/LineComponent.tsx";
import {addOrganizationMember} from "../../api/organizationApi.ts";
import {useParams} from "react-router-dom";

type Props = {
    onClose: () => void;
    onCreated: () => void;
    currentOrganization: UserOrganizations;
};

const field = "w-full rounded border border-border bg-surface p-2 font-body text-text";

const ASSIGNABLE_ROLES: Role[] = ["admin", "manager", "employee"]

export default function AddMemberCardComponent({onClose, onCreated, currentOrganization}: Props) {
    const {slug} = useParams()
    const [email, setEmail] = useState("");
    const [role, setRole] = useState<Role>("employee");
    const [saving, setSaving] = useState<boolean>()
    const [error, setError] = useState<string>()

    const isOwner = currentOrganization.role.toLowerCase() === "owner"
    const roleOptions = ASSIGNABLE_ROLES.filter(r => isOwner || r !== "admin")

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!email.trim()) return setError("Email is required.");

        setSaving(true);
        setError("");
        await addOrganizationMember(slug!, email, role.toUpperCase())
        onCreated();
        onClose();
    }

    return (
        <form onSubmit={handleSubmit} className="grid w-full gap-5 p-6">
            <label className="flex flex-col gap-1 font-body text-text">
                Email
                <input className={field} placeholder="Email" required
                       value={email} onInput={(e) => setEmail(e.currentTarget.value)}/>
            </label>

            <div className="grid row-auto w-full">
                <label className="w-full gap-1 font-body text-text">
                    Role</label>
                <select
                    value={role.toLowerCase()}
                    onChange={(e) => setRole(e.currentTarget.value as Role)}
                    className="w-full cursor-pointer rounded border border-border bg-surface p-1.5 text-text"
                >
                    {roleOptions.map((role) => (
                        <option key={role} value={role}>{role.toUpperCase()}</option>
                    ))}
                </select>
            </div>
            <LineComponent/>

            {error && <p role="alert" className="text-red-500">{error}</p>}

            <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} disabled={saving}
                        className="rounded border border-border p-2 px-4 text-text">
                    Cancel
                </button>
                <button type="submit" disabled={saving}
                        className="rounded bg-primary p-2 px-4 text-on-primary disabled:opacity-50">
                    {saving ? "Adding member..." : "Add member"}
                </button>
            </div>
        </form>
    );
}