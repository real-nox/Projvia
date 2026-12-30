import {CardSkeleton, HeaderSkeleton} from "../components/loading/ContentLoadersComponents.tsx";
import LineComponent from "../components/layout/LineComponent.tsx";
import {Navigate, useNavigate, useParams} from "react-router-dom";
import {useAuth} from "../hooks/UseAuth.tsx";
import {useCallback, useEffect, useState} from "react";
import type {PageState, StatusTasks, Task, taskStatus} from "../utils/GlobalTypes.ts";
import {getTaskById, updateTaskStatus} from "../api/taskApi.ts";
import IconOfName from "../components/layout/IconOfName.tsx";
import {code, formatDate} from "../utils/GlobalFunctions.ts";
import {Check, PackageOpen} from "lucide-react";

const TaskStatus: StatusTasks[] = [
    {value: "todo", color: "warning"},
    {value: "ongoing", color: "info"},
    {value: "completed", color: "success"},
];

export default function Task() {
    const {user} = useAuth()
    const navigate = useNavigate()
    const {slug} = useParams<{ slug: string }>()

    const {projectId, taskId} = useParams()
    const [state, setState] = useState<PageState>("loading");
    const [task, setTask] = useState<Task>()

    const [error, setError] = useState<String>("")
    useEffect(() => {
        const pid = Number.parseInt(projectId ?? "", 10);
        const tid = Number.parseInt(taskId ?? "", 10);

        if (!Number.isFinite(pid) || !Number.isFinite(tid)) {
            setState("notfound");
            return;
        }

        let cancelled = false;
        setState("loading");

        getTaskById(tid)
            .then((res) => {
                if (cancelled) return;
                console.log(res)
                if (!res.data || res.data.project_id !== pid) {
                    setState("notfound");
                    return;
                }

                if (user && user.id !== res.data.user_id) {
                    setState("notfound");
                    return;
                }
                setTask(res.data);
                setState("ready");
            })
            .catch(() => {
                if (!cancelled) setState("notfound");
            });

        return () => {
            cancelled = true;
        };
    }, [projectId, taskId, user]);

    const setStatus = useCallback(
        async (taskId: number, status: taskStatus) => {
            if (!task || task.status == status) return;

            setTask((prev) => ({...prev!, status: status}))
            try {
                await updateTaskStatus(taskId, status.toUpperCase());
            } catch {
                setError("Could not move the task. It was put back where it was.");
            }
        },
        [task]
    );

    if (!user) return <Navigate to={"/"} replace/>

    if (state === "notfound") return <Navigate to="/404" replace/>;

    if (state === "error") {
        return (
            <div role="alert" className="grid w-fit gap-3">
                <p className="text-text">Could not load this task.</p>
                <button
                    type="button"
                    className="w-fit rounded border border-primary bg-primary px-4 py-2 font-medium text-on-primary"
                >
                    Try again
                </button>
            </div>
        );
    }

    const loading = state === "loading" || !task;

    const taskStats = TaskStatus.find(t => t.value == task?.status.toLowerCase())

    return (
        <>
            {loading ? (
                <HeaderSkeleton/>
            ) : (
                <div className="grid gap-2 pb-2">

                    <span className="font-mono text-[11px] text-text">
                        <span className={"hover:underline cursor-pointer"}
                              onClick={() => navigate(`/${slug}/projects/`, {replace: true})}>
                              PROJECTS
                        </span>
                        / {""}
                        <span className={"hover:underline cursor-pointer"}
                              onClick={() => navigate(`/${slug}/projects/${projectId}`, {replace: true})}>
                            {code("PR", task.project_id)}
                        </span>
                        {""} / {code("TK", task.id)}
                    </span>

                    <div className={"flex justify-between align-middle items-center"}>
                        <p className="font-head text-[2.5rem] text-text">{task.title}</p>

                        {taskStats?.value === "completed" ?
                            (<div
                                className={"flex justify-around gap-1 items-center bg-success p-2 rounded text-text rotate-12"}>
                                <Check/><p className={"text-text"}> Completed</p>
                            </div>) :
                            (<button
                                className={"flex justify-around gap-1 items-center bg-accent p-2 rounded text-text"}
                                onClick={() => setStatus(task.id, "completed")}>
                                Mark as completed
                            </button>)
                        }
                    </div>
                </div>
            )}
            <LineComponent/>

            <div className="flex gap-10 pt-3" aria-busy={loading}>
                {
                    loading ? (
                        <>
                            <div className="flex-row w-[65%]">
                                <CardSkeleton/>
                                <CardSkeleton/>
                            </div>
                            <div className="flex-row w-[35%]">
                                <CardSkeleton/>
                                <CardSkeleton/>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex-row w-[65%]">
                                <div className={"bg-surface border border-border rounded p-5"}>
                                    <p className="font-head text-[1.6rem] text-text">Comments</p>
                                    <p className={"text-text"}>A venir</p>
                                </div>

                                <div className={"bg-surface border border-border rounded p-5 mt-5"}>
                                    <p className="font-head text-[1.6rem] text-text">Activity</p>
                                    <p className={"text-text"}>A venir</p>
                                </div>
                            </div>

                            <div className="flex-row w-[35%]">
                                <div
                                    className={"grid gap-3 grid-cols-1 bg-surface border border-border rounded p-5"}>
                                    <p className="font-head text-[1.6rem] text-text">Details</p>
                                    <LineComponent/>
                                    <div className="flex items-center justify-between">
                                        <p className="font-body text-muted">Assignee</p>
                                        <span className={"flex items-center gap-2"}>
                                            <IconOfName name={user.username} size={10}/>
                                            <p className={"text-text"}>{user.username}</p>
                                        </span>
                                    </div>

                                    <LineComponent/>
                                    <div className="flex items-center justify-between">
                                        <p className="font-body text-muted">Status</p>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="h-4 w-4 rounded-full"
                                                    style={{backgroundColor: `var(--${taskStats?.color})`}}
                                                    aria-hidden="true"
                                                />
                                                <span className="text-text">{taskStats?.value}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <LineComponent/>
                                    <div className="flex items-center justify-between">
                                        <p className="font-body text-muted">Due</p>
                                        <p className={"text-text"}>{formatDate(task.due_to)}</p>
                                    </div>

                                    <LineComponent/>
                                    <div className="flex items-center justify-between">
                                        <p className="font-body text-muted">Project</p>
                                        <button className={"text-text underline"}
                                                onClick={() => navigate(`/${slug}/projects/${projectId}`, {replace: true})}>
                                            {code("PR", task.project_id)}
                                        </button>
                                    </div>
                                </div>

                                <div className={"bg-surface border border-border rounded p-5 mt-5"}>
                                    <p className="font-head text-[1.6rem] text-text">My drawer</p>
                                    <div className={"flex justify-center align-middle"}>
                                        <p><PackageOpen size={60} strokeWidth={0.5} className={"text-muted"}/></p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
            </div>
        </>
    )
}