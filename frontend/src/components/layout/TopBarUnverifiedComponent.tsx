import {useAuth} from "../../hooks/UseAuth.tsx";
import IconOfName from "./IconOfName.tsx";

export default function TopBarUnverifiedComponent() {
    const { user } = useAuth()

    return (
        <div className={"bg-surface h-[8vh] border-b border-border items-center flex justify-between g-5 p-5 px-14"}>
            <p className="text-text font-head text-[1.9rem]">Projvia</p>
            <IconOfName name={user?.username ?? "GUEST"} size={10}/>
        </div>
    )
}