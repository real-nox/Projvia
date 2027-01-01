import {Check, Plus, X} from "lucide-react";
import {useOutletContext, useParams} from "react-router-dom";
import type {JoinStatus, Role, UserAuth, UserOrganizations} from "../utils/GlobalTypes.ts";
import LineComponent from "../components/layout/LineComponent.tsx";
import {useEffect, useState} from "react";
import {getOrganizationRequestMembers} from "../api/organizationApi.ts";
import IconOfName from "../components/layout/IconOfName.tsx";
import {formatDate} from "../utils/GlobalFunctions.ts";
import {useAuth} from "../hooks/UseAuth.tsx";

interface Members {
    id: number
    username: string
    role: Role
    email: string
    status: JoinStatus
    joined_at: string
}

const thStyle = "px-4 py-2.5 text-start text-[11px] font-mono font-medium tracking-wider text-muted"
const tdStyle = "px-4 py-3 text-sm text-text border-b border-border"
export default function Team() {
    const {user} = useAuth()
    const {slug} = useParams<{ slug: string }>()
    const {currentOrganization} = useOutletContext<{ currentOrganization: UserOrganizations }>()
    const [members, setMembers] = useState<Members[] | null>(null)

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
    }, [slug]);

    const removeCondition = (user: UserAuth, member: Members) => {
        //Not owner
        if (member.role.toLowerCase() !== "owner") {
            //Not same person
            if (user.id !== member.id) {
                //Current user is owner
                if (user.role.toLowerCase() === "owner") {
                    return true
                }

                //Current user is admin
                if (user.role.toLowerCase() === "admin" && member.role.toLowerCase() !== "admin") {
                    return true
                }
            }
            return false
        }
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
                        className="rounded border border-border text-on-primary flex items-center p-2 bg-primary">
                        <Plus/>Invite Member
                    </button>
                </div>
            </div>
            <LineComponent/>
            <div className={"py-3"}>
                <div className={"grid row-auto border border-border"}>
                    <div className={"grid grid-cols-5 bg-surface"}>
                        <p className={thStyle}>MEMBER</p>
                        <p className={thStyle}>ROLE</p>
                        <p className={thStyle}>STATUS</p>
                        <p className={thStyle}>JOINED</p>
                        <p className={thStyle}>ACTIONS</p>
                    </div>
                    <div className={"grid row-auto"}>
                        {members && members.filter(m => m.status.toLowerCase() === "active").map(member => {
                            let firstName = member.username.split(" ")[0];
                            firstName = firstName.charAt(0).toUpperCase() + firstName.substring(1, firstName.length);
                            const lastName = member.username.split(" ")[1].toUpperCase() ?? ""
                            return (
                                <div key={member.id} className="h-fit grid grid-cols-5">
                                    <p className={tdStyle}>
                                        <div className="flex text-text gap-2">
                                            <IconOfName name={member.username}/>
                                            <p>{firstName} {lastName}</p>
                                        </div>
                                    </p>
                                    <p className={tdStyle}>
                                        <div className="flex text-text gap-2">
                                            <p>{member.role}</p>
                                            <p className={"text-muted"}>{(user && !removeCondition(user, member)) ? "- PROTECTED" : null}</p>
                                        </div>
                                    </p>
                                    <p className={tdStyle}>{member.status}</p>
                                    <p className={tdStyle}>{formatDate(member.joined_at)}</p>
                                    <p className={tdStyle}>{user && removeCondition(user, member) ? (
                                        <button>Remove</button>
                                    ) : "-"}</p>
                                </div>
                            )
                        })}
                    </div>
                </div>
                {/*<table className={"table border border-border w-full"}>
                    <thead className="bg-surface">
                    <tr>
                        <th className={thStyle}>MEMBER</th>
                        <th className={thStyle}>ROLE</th>
                        <th className={thStyle}>STATUS</th>
                        <th className={thStyle}>JOINED</th>
                        <th className={thStyle}>ACTIONS</th>
                    </tr>
                    </thead>
                    <tbody>
                    {members && members.filter(m => m.status.toLowerCase() === "active").map(member => {
                        let firstName = member.username.split(" ")[0];
                        firstName = firstName.charAt(0).toUpperCase() + firstName.substring(1, firstName.length);
                        const lastName = member.username.split(" ")[1].toUpperCase() ?? ""
                        return (
                            <tr key={member.id} className="h-fit">
                                <td className={tdStyle}>
                                    <div className="flex text-text gap-2">
                                        <IconOfName name={member.username}/>
                                        <p>{firstName} {lastName}</p>
                                    </div>
                                </td>
                                <td className={tdStyle}>
                                    <div className="flex text-text gap-2">
                                        <p>{member.role}</p>
                                        <p className={"text-muted"}>{(user && !removeCondition(user, member)) ? "- PROTECTED" : null}</p>
                                    </div>
                                </td>
                                <td className={tdStyle}>{member.status}</td>
                                <td className={tdStyle}>{formatDate(member.joined_at)}</td>
                                <td className={tdStyle}>{user && removeCondition(user, member) ? (
                                    <button>Remove</button>
                                ) : "-"}</td>
                            </tr>
                        )
                    })}
                    </tbody>
                </table>
            */}</div>

            <div className={"py-3"}>
                <div className={"grid row-auto border border-border"}>
                    <div className={"grid grid-cols-5 bg-surface"}>
                        <p className={thStyle}>EMAIL</p>
                        <p className={thStyle}>ROLE</p>
                        <p className={thStyle}>STATUS</p>
                        <p className={thStyle}>REQUESTED</p>
                        <p className={thStyle}>ACTIONS</p>
                    </div>
                    <div className={"grid row-auto"}>
                        {members && members.filter(m => m.status.toLowerCase() !== "active").map(member => {
                        return (
                            <div key={member.id} className="h-fit grid grid-cols-5">
                                <p className={tdStyle}>{member.email}</p>
                                <p className={tdStyle}>{member.role}</p>
                                <p className={tdStyle}>{member.status}</p>
                                <p className={tdStyle}>{formatDate(member.joined_at)}</p>
                                <p className={tdStyle}>
                                    <div className="flex text-text gap-5">
                                        <button className={"flex gap-2 text-on-primary rounded py-1 px-3 bg-success"}>
                                            <Check/> Accept
                                        </button>
                                        <button className={"flex gap-2 rounded py-1 px-3 bg-border"}><X/> Decline
                                        </button>
                                    </div>
                                </p>
                            </div>
                        )
                    })}
                    </div>
                </div>
            </div>
        </>
    )
}