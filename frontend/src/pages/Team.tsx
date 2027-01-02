import {Check, Plus, X} from "lucide-react";
import {useNavigate, useOutletContext, useParams} from "react-router-dom";
import type {Members, Role, UserOrganizations} from "../utils/GlobalTypes.ts";
import LineComponent from "../components/layout/LineComponent.tsx";
import {useEffect, useState} from "react";
import {
    acceptJoinRequestOrganization,
    declineJoinRequestOrganization,
    getOrganizationRequestMembers, removeOrganizationMember, updateOrganizationMemberRole
} from "../api/organizationApi.ts";
import IconOfName from "../components/layout/IconOfName.tsx";
import {formatDate, highAuthority} from "../utils/GlobalFunctions.ts";
import {useAuth} from "../hooks/UseAuth.tsx";

const thStyle = "px-4 py-2.5 text-start text-[11px] font-mono font-medium tracking-wider text-muted"
const tdStyle = "px-4 py-3 text-sm text-text"

const ASSIGNABLE_ROLES: Role[] = ["admin", "manager", "employee"]

export default function Team() {
    const navigate = useNavigate()
    const {user} = useAuth()
    const {slug} = useParams<{ slug: string }>()
    const {currentOrganization, membersVersion} = useOutletContext<{ currentOrganization: UserOrganizations, membersVersion: number }>()
    const [members, setMembers] = useState<Members[] | null>(null)

    const [version, setVersion] = useState(0)
    const [actionError, setActionError] = useState("")

    useEffect(() => {
        let cancelled = false

        if (!slug) return
        getOrganizationRequestMembers(slug).then((res) => {
            if (cancelled) return
            setMembers(res.data ?? null)
        }).catch((err) => {
            console.log(err)
        })

        return () => {
            cancelled = true
        };
    }, [slug, version, membersVersion]);

    const acceptRequest = (member_id: number) => {
        if (!slug) return
        setActionError("")
        acceptJoinRequestOrganization(slug, member_id)
            .then((res) => {
                if (res.status === 200 || res.status === 300) {
                    setVersion((prevState) => prevState + 1)
                }
            }).catch(() => {
            setActionError("Could not accept the request.")
        })
    }

    const declineRequest = (member_id: number) => {
        if (!slug) return
        setActionError("")
        declineJoinRequestOrganization(slug, member_id)
            .then((res) => {
                if (res.status === 200 || res.status === 300) {
                    setVersion((prevState) => prevState + 1)
                }
            }).catch(() => {
            setActionError("Could not decline the request.")
        })
    }

    const removeMember = (member_id: number) => {
        if (!slug) return
        setActionError("")
        removeOrganizationMember(slug, member_id)
            .then((res) => {
                if (res.status === 200 || res.status === 300) {
                    setVersion((prevState) => prevState + 1)
                }
            }).catch(() => {
            setActionError("Could not decline the request.")
        })
    }

    const updateMemberRole = (member_id: number, role: Role) => {
        if (!slug || !role) return
        setActionError("")
        updateOrganizationMemberRole(slug, member_id, role)
            .then((res) => {
                if (res.status === 200 || res.status === 300) {
                    setVersion((prevState) => prevState + 1)
                }
            }).catch(() => {
            setActionError("Could not decline the request.")
        })
    }

    const getMemberAccess = (member: Members): "You" | "Removable" | "Protected" => {
        if (user?.id === member?.id) return "You"

        const myRole = currentOrganization.role.toLowerCase()
        const theirRole = member.role.toLowerCase()

        if (theirRole === "owner") return "Protected"
        if (myRole === "owner") return "Removable"
        if (myRole === "admin" && theirRole !== "admin") return "Removable"
        return "Protected"
    }

    const isOwner = currentOrganization.role.toLowerCase() === "owner"
    const roleOptions = ASSIGNABLE_ROLES.filter(r => isOwner || r !== "admin")

    const canCreate = highAuthority(currentOrganization.role)
    const openAddMember = () => {
        if (canCreate)
            navigate(`/${slug}/team?add=member`)
    }

    return (
        <>
            <div className="flex justify-between items-center">
                <div>
                    <p className={"text-muted text-[11px] font-mono"}>{currentOrganization.name.toUpperCase()} / 06
                        -
                        TEAM</p>
                    <p className={"text-text text-[2.5rem] font-head"}>Team</p>
                </div>
                <div>
                    <button
                        className="rounded border border-border text-on-primary flex items-center p-2 bg-primary"
                        onClick={openAddMember}>
                        <Plus/>Invite Member
                    </button>
                </div>
            </div>
            <LineComponent/>
            <div className={"py-3"}>
                <div className="min-w-187.5">
                    <p className="py-2 text-text font-head text-[1.1rem]">Team Members</p>
                    <div className={"grid row-auto border border-border"}>
                        <div className={"grid grid-cols-5 bg-surface"}>
                            <p className={thStyle}>MEMBER</p>
                            <p className={thStyle}>ROLE</p>
                            <p className={thStyle}>STATUS</p>
                            <p className={thStyle}>JOINED</p>
                            <p className={thStyle}>ACTIONS</p>
                        </div>
                        <div className="max-h-96 overflow-auto border border-border">
                            {members && members.filter(m => m.status.toLowerCase() === "active").map(member => {
                                const fullName = member.username.split(" ")
                                let firstName = fullName[0];
                                let lastName = fullName.length > 0 ? fullName[1] : ""

                                firstName = firstName.charAt(0).toUpperCase() + firstName.substring(1, firstName.length);

                                lastName = lastName ? member.username.split(" ")[1].toUpperCase() : "";
                                return (
                                    <div key={member.id}
                                         className="h-fit grid grid-cols-5 items-center border-b border-border">
                                        <p className={tdStyle}>
                                            <div className="flex text-text gap-2 items-center">
                                                <IconOfName name={member.username}/>
                                                <p>{firstName} {lastName}</p>
                                            </div>
                                        </p>
                                        <div className={tdStyle}>
                                            {getMemberAccess(member) === "Removable" ? (
                                                <select
                                                    aria-label={`Role of ${member.username}`}
                                                    value={member.role.toLowerCase()}
                                                    onChange={(e) => updateMemberRole(member.id, e.target.value as Role)}
                                                    className="w-full max-w-40 cursor-pointer rounded border border-border bg-surface p-1.5 text-text"
                                                >
                                                    {roleOptions.map((role) => (
                                                        <option key={role} value={role}>{role.toUpperCase()}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <div className="flex gap-1">
                                                    <span>{member.role}</span>
                                                    <span className="text-muted">- {getMemberAccess(member)}</span>
                                                </div>
                                            )}
                                        </div>
                                        <p className={tdStyle}>{member.status}</p>
                                        <p className={tdStyle}>{formatDate(member.joined_at)}</p>
                                        <p className={tdStyle}>{user && getMemberAccess(member) === "Removable" ? (
                                            <button type="button"
                                                    onClick={() => removeMember(member.id)}
                                                    className="cursor-pointer flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-3 text-on-primary py-1 bg-danger">
                                                <X size={16}/> Remove
                                            </button>
                                        ) : "-"}</p>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {actionError && <p role="alert" className="text-red-500">{actionError}</p>}


            <div className={"py-3"}>
                <div className="min-w-187.5">
                    <p className="py-2 text-text font-head text-[1.1rem]">Request Members</p>
                    <div className={"grid row-auto border border-border"}>
                        <div className={"grid grid-cols-5 bg-surface"}>
                            <p className={thStyle}>EMAIL</p>
                            <p className={thStyle}>ROLE</p>
                            <p className={thStyle}>STATUS</p>
                            <p className={thStyle}>REQUESTED</p>
                            <p className={thStyle}>ACTIONS</p>
                        </div>
                        <div className="max-h-96 overflow-auto border border-border">
                            {members && members.filter(m => m.status.toLowerCase() === "pending").map(member => {
                                return (
                                    <div key={member.id} className="h-fit grid grid-cols-5">
                                        <p className={tdStyle}>{member.email}</p>
                                        <p className={tdStyle}>{member.role}</p>
                                        <p className={tdStyle}>{member.status}</p>
                                        <p className={tdStyle}>{formatDate(member.joined_at)}</p>
                                        <p className={tdStyle}>
                                            <div className="flex text-text gap-5">
                                                <div className="flex flex-wrap gap-2">
                                                    <button
                                                        onClick={() => acceptRequest(member.id)}
                                                        type="button"
                                                        className="cursor-pointer flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-3 py-1 bg-success text-on-primary">
                                                        <Check size={16}/> Accept
                                                    </button>
                                                    <button type="button"
                                                            onClick={() => declineRequest(member.id)}
                                                            className="cursor-pointer flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-3 py-1 bg-border text-text">
                                                        <X size={16}/> Decline
                                                    </button>
                                                </div>
                                            </div>
                                        </p>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <div className={"py-3"}>
                <div className="min-w-187.5">
                    <p className="py-2 text-text font-head text-[1.1rem]">Declined Requests</p>
                    <div className={"grid row-auto border border-border"}>
                        <div className={"grid grid-cols-5 bg-surface"}>
                            <p className={thStyle}>EMAIL</p>
                            <p className={thStyle}>ROLE</p>
                            <p className={thStyle}>STATUS</p>
                            <p className={thStyle}>REQUESTED</p>
                            <p className={thStyle}>ACTIONS</p>
                        </div>
                        <div className="max-h-96 overflow-auto border border-border">
                            {members && members.filter(m => m.status.toLowerCase() == "declined").map(member => {
                                return (
                                    <div key={member.id} className="h-fit grid grid-cols-5">
                                        <p className={tdStyle}>{member.email}</p>
                                        <p className={tdStyle}>{member.role}</p>
                                        <p className={tdStyle}>{member.status}</p>
                                        <p className={tdStyle}>{formatDate(member.joined_at)}</p>
                                        <p className={tdStyle}>
                                            <div className="flex text-text gap-5">
                                                <div className="flex flex-wrap gap-2">
                                                    <p>-</p>
                                                </div>
                                            </div>
                                        </p>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}