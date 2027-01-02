import {useAuth} from "../../hooks/UseAuth.tsx";
import type {UserOrganizations} from "../../utils/GlobalTypes.ts";
import {useTheme} from "../../hooks/UseTheme.tsx";
import {Moon, Sun} from "lucide-react";
import OrganizationList from "../organization/OrganizationList.tsx";
import IconOfName from "./IconOfName.tsx";
import {useNavigate} from "react-router-dom";

export default function TopBarComponent
({organizationUser, currentOrganizationUser, setCurrentOrganization}:
 {
     organizationUser: UserOrganizations[],
     currentOrganizationUser: UserOrganizations,
     setCurrentOrganization: (org: UserOrganizations) => void
 }
) {
    const navigate = useNavigate()
    const {user} = useAuth()
    const {toggleTheme, theme} = useTheme()

    return (
        <div
            className={"bg-surface px-14 h-[8vh] border-b border-border items-center flex g-5 p-5 justify-between w-full"}>

            <div className="flex items-center justify-between h-full gap-5 w-max">
                <button className={"text-text font-head text-[1.9rem] cursor-pointer"} onClick={() => navigate("/", {replace: true})}>Projvia</button>
                <OrganizationList
                    organizationUser={organizationUser}
                    currentOrganizationUser={currentOrganizationUser}
                    setCurrentOrganization={setCurrentOrganization}
                />
            </div>
            <div className="flex gap-2 items-center">
                <div>
                    {
                        theme === "light" ?
                            <Moon size={30} className={"text-text"} onClick={() => toggleTheme("dark")}/> :
                            <Sun size={30} className={"text-text"} onClick={() => toggleTheme('light')}/>
                    }
                </div>
                <IconOfName name={user!.username} size={10}/>
            </div>
        </div>
    )
}