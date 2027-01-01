import {useNavigate, useOutletContext, useParams} from "react-router-dom";
import type {Projects, UserOrganizations} from "../utils/GlobalTypes.ts";
import {useEffect, useState} from "react";
import LineComponent from "../components/layout/LineComponent.tsx";
import {Clock, Grid, Plus, Table} from "lucide-react";
import {getOrgProjectsByUser} from "../api/projectApi.ts";
import {highAuthority} from "../utils/GlobalFunctions.ts";
import GridView from "../components/views/GridView.tsx";

export default function ProjectsPage() {
    const {slug} = useParams()
    const navigate = useNavigate()

    const {currentOrganization, projectsVersion} = useOutletContext<{
        currentOrganization: UserOrganizations,
        projectsVersion: number
    }>()
    const [result, setResult] = useState<{
        orgId: UserOrganizations["id_org"]
        projects: Projects[]
        failed: boolean
    } | null>(null)
    const [view, setView] = useState<'grid' | 'timeline' | 'table'>('grid')

    const canCreate = highAuthority(currentOrganization.role)
    const openCreateProject = () => {
        if (canCreate)
            navigate(`/${slug}/projects?create=project`)
    }

    //fetch ProjectsPage
    useEffect(() => {
        let active = false
        const orgId = currentOrganization.id_org

        if (!active) {
            getOrgProjectsByUser(currentOrganization)
                .then((res) => {
                    if (!active)
                        setResult({orgId: orgId, projects: res?.data ?? [], failed: !res?.data})
                })
                .catch(() => {
                    if (!active) {
                        setResult({orgId, projects: [], failed: true})
                    }
                })
        }

        return () => {
            active = true;
        }
    }, [currentOrganization, projectsVersion]);

    const loading = result?.orgId !== currentOrganization.id_org
    const projects = loading ? [] : result.projects

    return (
        <>
            <div className="flex justify-between items-center">
                <div>
                    <p className={"text-muted text-[11px] font-mono"}>{currentOrganization.name.toUpperCase()} / 03 -
                        PROJECTS</p>
                    <p className={"text-text text-[2.5rem] font-head"}>Projects</p>
                </div>
                <div>
                    {canCreate && (
                        <button
                            onClick={openCreateProject}
                            className="rounded border border-border text-on-primary flex items-center p-2 bg-primary">
                            <Plus/>New project
                        </button>
                    )}
                </div>
            </div>
            <div>
                <LineComponent/>
                <div className={"flex gap-5 align-middle py-2 text-text"}>
                    <button
                        className={"flex cursor-pointer"}
                        onClick={() => setView('grid')}
                    ><Grid/> Grid
                    </button>
                    <button
                        className={"flex cursor-pointer"}
                        onClick={() => setView('timeline')}
                    ><Clock/> Timeline
                    </button>
                    <button
                        className={"flex cursor-pointer"}
                        onClick={() => setView('table')}
                    ><Table/> Table
                    </button>
                </div>
                <LineComponent/>
                <div className="pt-2 text-text">
                    {view !== 'grid' ? <p>Coming soon</p>
                        : !loading && result.failed ? <p role="alert">Could not load projects.</p>
                            : !loading && projects.length === 0 ? <p className="text-center">No project</p>
                                : <GridView loading={loading} projects={projects}/>}
                </div>
            </div>
        </>
    )
}