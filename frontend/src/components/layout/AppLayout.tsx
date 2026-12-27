import {Navigate, Outlet, useLocation, useNavigate, useParams, useSearchParams} from "react-router-dom";
import LeftBarComponent from "./LeftBarComponent.tsx";
import TopBarComponent from "./TopBarComponent.tsx";
import {getOrg} from "../../api/organizationApi.ts";
import {useCallback, useEffect, useState} from "react";
import type {UserOrganizations} from "../../utils/GlobalTypes.ts";
import AuthLoader from "../loading/AuthLoaderComponent.tsx";
import ModalLayout from "./ModalLayout.tsx";
import Settings from "../../pages/Settings.tsx";

export default function AppLayout() {
    const [params, setParams] = useSearchParams();
    const {slang} = useParams()
    const {pathname} = useLocation()
    const navigate = useNavigate()

    const [organizationUser, setOrganizationUser] = useState<UserOrganizations[] | null>(null)
    const [loadingInfo, setLoadingInfo] = useState<boolean>(true)
    const [error, setError] = useState<boolean>(false);
    const [attempt, setAttempt] = useState(0)

    const showSettings = params.get('settings') === 'me'

    const openSettings = () => setParams({ settings: 'me' })
    const closeSettings = () => setParams({})

    //Load List of organizations
    useEffect(() => {
        let active = false

        getOrg()
            .then((r) => {
                if (!active) setOrganizationUser(r ?? [])
            })
            .catch(() => setError(true))
            .finally(() => {
                if (!active) setLoadingInfo(false)
            })

        return () => {
            active = true
        }
    }, [attempt])

    const retry = async () => {
        setError(false)
        setLoadingInfo(true)
        setAttempt((old) => old + 1)
    }

    //Current org
    const currentOrganization = organizationUser?.find((org) => org.slang === slang)

    const selectOrganization = useCallback((org: UserOrganizations) => {
        const section = pathname.split("/").slice(2).join("/") || "dashboard"
        if (section.includes("projects/"))
            return navigate(`/${org.slang}/dashboard`)
        return navigate(`/${org.slang}/${section}`)
    }, [pathname, navigate])

    if (loadingInfo) return <AuthLoader/>

    if (error) return <AuthLoader onRetry={retry}/>

    if (!currentOrganization || !organizationUser) return <Navigate to={"/404"} replace/>

    return (
        <div className={"bg-bg h-screen w-screen"}>
            <TopBarComponent
                organizationUser={organizationUser}
                currentOrganizationUser={currentOrganization}
                setCurrentOrganization={selectOrganization}/>
            <div className={"h-[92vh] w-screen flex"}>
                <LeftBarComponent currentOrganization={currentOrganization} openSettings={openSettings}/>
                <div className={"w-full p-10 px-12"}>
                    <Outlet context={{currentOrganization}}/>
                    <ModalLayout title={"Settings"} isOpen={showSettings} onClose={closeSettings}>
                        <Settings />
                    </ModalLayout>
                </div>
            </div>
        </div>
    )
}