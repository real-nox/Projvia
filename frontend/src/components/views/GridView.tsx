import {PageLoader} from "../loading/ContentLoadersComponents.tsx";
import type {Projects} from "../../utils/GlobalTypes.ts";
import ProjectCardComponent from "../cards/ProjectCardComponent.tsx";

export default function GridView({loading, projects}: {loading: boolean, projects: Projects[]}) {
    return (
        <div
            className={"grid grid-cols-[repeat(auto-fit,minmax(max(30%,250px),1fr))] gap-5 mt-2 w-full"}>
            {
                loading ?
                    <PageLoader/> :
                    projects.map((project) => <ProjectCardComponent key={project.project_id} p={project}/>)
            }
        </div>
    )
}