import {Navigate, useNavigate, useOutletContext, useParams} from "react-router-dom";
import type {Projects, UserOrganizations} from "../utils/GlobalTypes.ts";
import {useEffect, useState} from "react";
import LineComponent from "../components/layout/LineComponent.tsx";
import {useAuth} from "../hooks/UseAuth.tsx";
import {Clock, Grid, Plus, Table} from "lucide-react";
import {getOrgProjectsByUser} from "../api/projectApi.ts";
import {highAuthority} from "../utils/GlobalFunctions.ts";
import GridView from "../components/views/GridView.tsx";

export default function ProjectsPage() {
    const {slug} = useParams()
    const {user} = useAuth();
    const navigate = useNavigate()

    const {currentOrganization} = useOutletContext<{ currentOrganization: UserOrganizations }>()
    const [projects, setProjects] = useState<Projects[] | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [view, setView] = useState<'grid' | 'timeline' | 'table'>('grid')

    const canCreate = highAuthority(currentOrganization.role)
    const openCreateProject = () => {
        if (canCreate)
            navigate(`/${slug}/projects?create=project`)
    }

    //fetch ProjectsPage
    useEffect(() => {
        let active = false

        if (!active) {
            getOrgProjectsByUser(currentOrganization)
                .then((res) => setProjects(res?.data || null))
                .finally(() => setLoading(false));
        }

        return () => {
            active = true;
        }
    }, [currentOrganization]);

    if (!user) return <Navigate to={"/"} replace/>

    const OnViewRender = ({loading, projects}: {loading: boolean, projects: Projects[]}) => {
        switch (view) {
            case 'grid':
                return <GridView loading={loading} projects={projects} />
            case "table":
            case "timeline":
                return <p>Coming soon</p>
        }
    }

    return (
        <>
            <div className="flex justify-between items-center">
                <div>
                    <p className={"text-muted text-[11px] font-mono"}>{currentOrganization.name.toUpperCase()} / 02 -
                        PROJECTS</p>
                    <p className={"text-text text-[2.5rem] font-head"}>Projects</p>
                </div>
                <div>
                    {
                        (currentOrganization.role.toLowerCase() === "owner" || currentOrganization.role === "admin") &&
                        <button
                            onClick={openCreateProject}
                            className="rounded border border-border text-on-primary flex items-center p-2 bg-primary">
                            <Plus/>New project
                        </button>
                    }
                </div>
            </div>
            <div>
                <LineComponent/>
                <div className={"flex gap-5 align-middle py-2 text-text"}>
                    <button
                        className={"flex cursor-pointer"}
                        onClick={() => setView('grid')}
                    ><Grid/> Grid</button>
                    <button
                        className={"flex cursor-pointer"}
                        onClick={() => setView('timeline')}
                    ><Clock/> Timeline</button>
                    <button
                        className={"flex cursor-pointer"}
                        onClick={() => setView('table')}
                    ><Table/> Table</button>
                </div>
                <LineComponent/>
                <div className="pt-2">
                    {
                        (!projects || projects.length === 0) ? (
                            <div className={"flex justify-center text-text"}>No project</div>
                        ) : <OnViewRender projects={projects} loading={loading}/>
                    }
                </div>
                {/*<table border={1} className={"table table-striped border-border"}>
                    <thead>
                    <tr>
                        <th className={"text-text"}>PROJECT</th>
                        <th className={"text-text"}>STATUS</th>
                        <th className={"text-text"}>DUE DATE</th>
                    </tr>
                    </thead>
                    <tbody>
                    {
                        projects?.map((item: Project) => (
                            <tr
                                draggable
                                onDragStart={(e)=> e.dataTransfer.setData("id", item.id.toString())}
                                key={item.id}>
                                <td className={"text-text"}>{item.label}{item.description}</td>
                                <td className={"text-text"}>{item.updatedAt}</td>
                                <td className={"text-text"}>{item.dueTo}</td>
                            </tr>
                        ))
                    }
                    </tbody>
                </table>
           */} </div>
        </>
    )
}