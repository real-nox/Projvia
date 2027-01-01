import {type FormEvent, useEffect, useState} from "react";
import type {Member, UserOrganizations} from "../../utils/GlobalTypes.ts";
import {createProject} from "../../api/projectApi.ts";
import {useParams} from "react-router-dom";
import {getOrgMembers} from "../../api/organizationApi.ts";

type Props = {
    onClose: () => void;
    onCreated: () => void;
    currentOrganization: UserOrganizations;
};

const field = "w-full rounded border border-border bg-surface p-2 font-body text-text";

export default function ProjectCreateCardComponent({onClose, onCreated, currentOrganization}: Props) {
    const {slug} = useParams();

    const [organizationMembers, setOrganizationMembers] = useState<Member[] | null>(null)

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dueTo, setDueTo] = useState("");
    const [memberIds, setMemberIds] = useState<number[]>([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!slug) return;
        let ignore = false;

        getOrgMembers(slug)
            .then((res) => {
                if (ignore) return;
                if (res.data) setOrganizationMembers(res.data);
                else setError("Could not load members.");
            })
            .catch(() => {
                if (!ignore) setError("Could not load members.");
            });

        return () => { ignore = true; };
    }, [slug]);

    if (!organizationMembers) return

    const selected = organizationMembers.filter((u) => memberIds.includes(u.id));
    const available = organizationMembers.filter((u) => !memberIds.includes(u.id));

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!title.trim()) return setError("Project title is required.");

        setSaving(true);
        setError("");
        await createProject({
            title: title.trim(),
            description: description.trim(),
            dueTo: dueTo ? new Date(`${dueTo}T23:59:59`).toISOString() : null,
            memberIds,
            orgId: currentOrganization.id_org,
        });
        onCreated();
        onClose();
    }

    return (
        <form onSubmit={handleSubmit} className="grid w-full gap-5 p-6">
            <label className="flex flex-col gap-1 font-body text-text">
                Project title
                <input className={field} placeholder="Project 1" required
                       value={title} onChange={(e) => setTitle(e.target.value)}/>
            </label>

            <label className="flex flex-col gap-1 font-body text-text">
                Description (optional)
                <textarea className={`${field} resize-none`} rows={3}
                          value={description} onChange={(e) => setDescription(e.target.value)}/>
            </label>

            <div className="flex flex-col gap-2">
                <label className="flex flex-col gap-1 font-body text-text">
                    Members
                    <select className={field} value=""
                            onChange={(e) => {
                                const id = Number(e.target.value);
                                setMemberIds((ids) => [...ids, id]);
                            }}>
                        <option value="" disabled>Add a member</option>
                        {available.map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
                    </select>
                </label>

                <div className="flex flex-wrap gap-2">
                    {selected.map((u) => (
                        <span key={u.id} className="flex items-center gap-2 rounded-full border border-border px-3 py-1 text-text">
                            {u.username}
                            <button type="button" aria-label={`Remove ${u.username}`}
                                    onClick={() => setMemberIds((ids) => ids.filter((id) => id !== u.id))}>
                                ×
                            </button>
                        </span>
                    ))}
                </div>
            </div>

            <label className="flex flex-col gap-1 font-body text-text">
                Due date (optional)
                <input type="date" className={field}
                       value={dueTo} onChange={(e) => setDueTo(e.target.value)}/>
            </label>

            {error && <p role="alert" className="text-red-500">{error}</p>}

            <div className="flex justify-end gap-2">
                <button type="button" onClick={onClose} disabled={saving}
                        className="rounded border border-border p-2 px-4 text-text">
                    Cancel
                </button>
                <button type="submit" disabled={saving}
                        className="rounded bg-primary p-2 px-4 text-on-primary disabled:opacity-50">
                    {saving ? "Creating..." : "Create project"}
                </button>
            </div>
        </form>
    );
}