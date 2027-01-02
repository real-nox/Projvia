import {Navigate, Outlet, useLocation, useNavigate, useParams, useSearchParams} from "react-router-dom";
import LeftBarComponent from "./LeftBarComponent.tsx";
import TopBarComponent from "./TopBarComponent.tsx";
import {getOrg} from "../../api/organizationApi.ts";
import {useCallback, useEffect, useState} from "react";
import type {UserOrganizations} from "../../utils/GlobalTypes.ts";
import AuthLoader from "../loading/AuthLoaderComponent.tsx";
import ModalLayout from "./ModalLayout.tsx";
import Settings from "../../pages/Settings.tsx";
import ProjectCreateCardComponent from "../cards/ProjectCreateCardComponent.tsx";
import {useAuth} from "../../hooks/UseAuth.tsx";
import {highAuthority} from "../../utils/GlobalFunctions.ts";
import CreationModalLayout from "./CreationModalLayout.tsx";
import AddMemberCardComponent from "../cards/AddMemberCardComponent.tsx";

export default function AppLayout() {
    const [params, setParams] = useSearchParams();
    const {slug} = useParams()
    const {pathname} = useLocation()
    const navigate = useNavigate()
    const {user} = useAuth()

    const [organizationUser, setOrganizationUser] = useState<UserOrganizations[] | null>(null)
    const [loadingInfo, setLoadingInfo] = useState<boolean>(true)
    const [error, setError] = useState<boolean>(false);
    const [attempt, setAttempt] = useState(0)

    const [projectsVersion, setProjectsVersion] = useState(0)
    const [membersVersion, setMembersVersion] = useState(0)

    const showSettings = params.get('settings') === 'me'
    const isProjectsPage = pathname.replace(/\/$/, "") === `/${slug}/projects`
    const isTeamPage = pathname.replace(/\/$/, "") === `/${slug}/team`

    const showCreateProject =
        isProjectsPage &&
        !!user && highAuthority(user.role) &&
        params.get('create') === 'project'

    const showAddMember =
        isTeamPage &&
        !!user && highAuthority(user.role) &&
        params.get('add') === 'member'

    const openSettings = () =>
        setParams((prev) => {
            prev.set('settings', 'me')
            return prev
        })

    const closeSettings = () =>
        setParams((prev) => {
            prev.delete('settings')
            return prev
        }, {replace: true})

    const closeCreateProject = () =>
        setParams((prev) => {
            prev.delete('create')
            return prev
        }, {replace: true})

    const closeAddMember = () =>
        setParams((prev) => {
            prev.delete('add')
            return prev
        }, {replace: true})

    //Load List of organizations
    useEffect(() => {
        let cancelled = false

        getOrg()
            .then((r) => {
                if (!cancelled) setOrganizationUser(r ?? [])
            })
            .catch(() => {
                if (!cancelled) setError(true)
            })
            .finally(() => {
                if (!cancelled) setLoadingInfo(false)
            })

        return () => {
            cancelled = true
        }
    }, [attempt])

    const retry = async () => {
        setError(false)
        setLoadingInfo(true)
        setAttempt((old) => old + 1)
    }

    //Current org
    const currentOrganization = organizationUser?.find((org) => org.slang === slug)

    const selectOrganization = useCallback((org: UserOrganizations) => {
        const section = pathname.split("/").slice(2).join("/") || "dashboard"
        if (section.includes("projects/"))
            return navigate(`/${org.slang}/dashboard`)
        return navigate(`/${org.slang}/${section}`)
    }, [pathname, navigate])

    if (loadingInfo) return <AuthLoader/>

    if (error) {
        if (attempt >= 3) return <Navigate to={"/"} replace/>
        return <AuthLoader onRetry={retry}/>
    }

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
                    <Outlet context={{currentOrganization, projectsVersion, membersVersion}}/>
                    {showSettings && <ModalLayout title={"Settings"} isOpen={showSettings} onClose={closeSettings}>
                        <Settings/>
                    </ModalLayout>}
                    {(showCreateProject) &&
                        <CreationModalLayout description={"Group related tasks in one place."} isOpen={showCreateProject} onClose={closeCreateProject} title={"New project"} size={"min(100vw,30rem)"}>
                            <ProjectCreateCardComponent
                                currentOrganization={currentOrganization}
                                onClose={closeCreateProject}
                                onCreated={() => setProjectsVersion((v) => v + 1)}
                            />
                        </CreationModalLayout>}
                    {(showAddMember) &&
                        <CreationModalLayout description={`Send an email invitation to ${slug}.`} isOpen={showAddMember} onClose={closeAddMember} title={"Add Member"} size={"min(100vw,30rem)"} height={"min(53vh,23rem)"}>
                            <AddMemberCardComponent
                                currentOrganization={currentOrganization}
                                onClose={closeAddMember}
                                onCreated={() => setMembersVersion((v) => v + 1)}
                            />
                        </CreationModalLayout>}
                </div>
            </div>
        </div>
    )
}