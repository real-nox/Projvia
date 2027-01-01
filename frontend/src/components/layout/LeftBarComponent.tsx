import type {listBarOptions, Role, UserOrganizations} from "../../utils/GlobalTypes.ts";
import {useParams} from "react-router-dom";
import LineComponent from "./LineComponent.tsx";
import {
    Bell,
    BriefcaseBusiness,
    Building,
    CalendarDays,
    ClipboardCheck,
    HomeIcon,
    Settings,
    UserGroup
} from "lucide-react";
import LeftBarOptionComponent from "../ui/LeftBarOptionComponent.tsx";

export default function LeftBarComponent({currentOrganization, openSettings}: { currentOrganization: UserOrganizations, openSettings: () => void }) {
    const {slug} = useParams<{ slug: string }>();

    const role: Role = currentOrganization?.role.toLowerCase() as "owner" | "admin" | "manager" | "employee" ?? "employee"

    const RoleOption: listBarOptions[] = [
        {
            id: "overview",
            label: "Overview",
            icon: <HomeIcon/>,
            to: `/${slug}/dashboard`,
            roles: ["employee", "admin", "manager", "owner"]
        },
        {
            id: "timeline",
            label: "Timeline",
            icon: <CalendarDays/>,
            to: `/${slug}/timeline`,
            roles: ["employee", "admin", "manager", "owner"]
        },
        {
            id: "projects",
            label: "Projects",
            icon: <BriefcaseBusiness/>,
            to: `/${slug}/projects`,
            roles: ["employee", "owner", "manager", "admin"]
        },
        {
            id: "tasks",
            label: "Tasks",
            to: `/${slug}/tasks`,
            icon: <ClipboardCheck/>,
            roles: ["employee", "owner", "manager", "admin"]
        },
        {
            id: "notifications",
            label: "Notifications",
            to: `/${slug}/notifications`,
            icon: <Bell/>,
            roles: ["employee", "admin", "manager", "owner"]
        }
    ]

    const ManagementOption: listBarOptions[] = [
        {
            id: "manager",
            label: "Team",
            to: `/${slug}/team`,
            icon: <UserGroup/>,
            roles: ["manager", "admin", "owner"]
        },
        {
            id: "owner",
            label: "Organization",
            icon: <Building/>,
            to: `/${slug}/organization/settings`,
            roles: ["owner"]
        },
    ]

    const isManager = (role === "manager" || role === "admin" || role === "owner")

    const SettingOption: listBarOptions = {
        id: "settings",
        label: "Settings",
        to: '?settings=me',
        icon: <Settings/>,
        roles: ["employee", "manager", "admin", "owner"]
    }

    return (
        <aside
            className="group bg-surface w-20 hover:w-56 h-full border-r border-border p-3 flex flex-col gap-1.5 transition-[width] duration-200 overflow-hidden">
            {
                RoleOption.filter((item) =>
                    item.roles.includes(role)
                ).map((item) => (
                    <LeftBarOptionComponent key={item.id} option={item}/>
                ))
            }
            {
                isManager &&
                <>
                    <LineComponent/>
                    {
                        ManagementOption.filter((item) => item.roles.includes(role))
                            .map(item => (
                                <LeftBarOptionComponent key={item.id} option={item}/>
                            ))
                    }
                </>
            }
            <LineComponent/>
            <LeftBarOptionComponent option={SettingOption} openModal={openSettings}/>


        </aside>
    )
}