import {ScheduleXCalendar, useCalendarApp} from "@schedule-x/react";
import {
    createViewDay,
    createViewMonthAgenda,
    createViewMonthGrid,
    createViewWeek,
    createViewWeekAgenda
} from "@schedule-x/calendar";
import {Temporal} from "temporal-polyfill";
import {useEffect, useState} from "react";
import {createEventsServicePlugin} from "@schedule-x/events-service";
import "@schedule-x/theme-default/dist/index.css";
import "../public/calendar.css"
import {formatDateYear} from "../utils/GlobalFunctions.ts";
import {Navigate, useNavigate, useOutletContext, useParams} from "react-router-dom";
import {useAuth} from "../hooks/UseAuth.tsx";
import type {StatusTasks, Task, UserOrganizations} from "../utils/GlobalTypes.ts";
import {getTaskByUser} from "../api/taskApi.ts";
import LineComponent from "../components/layout/LineComponent.tsx";

const TaskStatus: StatusTasks[] = [
    {value: "todo", color: "warning"},
    {value: "ongoing", color: "info"},
    {value: "completed", color: "success"},
];


export function Calendar() {
    const {currentOrganization} = useOutletContext<{ currentOrganization: UserOrganizations }>()
    const {slug} = useParams<{ slug: string }>()
    const {user} = useAuth()
    const navigate = useNavigate()

    const [tasks, setTasks] = useState<Task[]>()
    const [selected, setSelected] = useState<string | null>(null);
    const [eventsService] = useState(() => createEventsServicePlugin());

    useEffect(() => {
        if (!user) return;
        let cancelled = false;

        getTaskByUser(user.id, slug!)
            .then((res) => {
                if (!cancelled) setTasks(res.data);
            })
            .catch((err) => console.error(err));

        return () => {
            cancelled = true;
        };
    }, [user, slug]);

    const calendar = useCalendarApp({
        views: [createViewDay(), createViewWeekAgenda(), createViewWeek(), createViewMonthGrid(), createViewMonthAgenda()],
        plugins: [eventsService],
        callbacks: {
            onClickDate(date) {
                setSelected(date.toString());
            },
            onClickAgendaDate(date) {
                setSelected(date.toString());
            },
            onClickDateTime(dateTime) {
                setSelected(dateTime.toPlainDate().toString());
            },
            onEventClick(event) {
                setSelected(event.start.toString().slice(0, 10));
            },
        },
    });

    useEffect(() => {
        if (!calendar || !tasks) return

        eventsService.set(
            tasks
                .filter((t) => t.due_to)
                .map((t) => {
                    const day = Temporal.PlainDate.from(t.due_to.slice(0, 10))
                    return {
                        id: String(t.id),
                        title: t.title,
                        calendarId: t.status.toLowerCase(),
                        start: day,
                        end: day,
                        people: t.username? [t.username] : [""],
                        description: String(t.project_id)
                    }
                })
        )
    }, [calendar, eventsService, tasks])

    if (!user) return <Navigate to={"/"} replace/>

    const currentEvents = selected
        ? eventsService.getAll().filter(
            (e) =>
                e.start.toString().slice(0, 10) <= selected &&
                e.end.toString().slice(0, 10) >= selected
        )
        : [];

    return (
        <>
            <div className="flex justify-between items-center">
                <div>
                    <p className={"text-muted text-[11px] font-mono"}>{currentOrganization.name.toUpperCase()} / 02
                        -
                        CALENDAR</p>
                    <p className={"text-text text-[2.5rem] font-head"}>Team</p>
                </div>
            </div>
            <LineComponent/>
            <div className="grid row-auto gap-2 py-3">
                <ScheduleXCalendar calendarApp={calendar}/>
                {selected && (
                    <div className="p-4 bg-surface border border-text">
                        <h1 className="font-head text-[1.25rem] text-text">
                            {formatDateYear(selected)}
                        </h1>

                        {currentEvents.length === 0 && <p className="text-muted">No events.</p>}

                        {currentEvents.map((e) => {
                            if (!e.calendarId) return
                            const taskStatus = TaskStatus.find(ts => ts.value === e.calendarId)?.color
                            return (
                                <>
                                    <LineComponent/>
                                    <div
                                        onClick={() => navigate(`/${slug}/projects/${e.description}/tasks/${e.id}`, {replace: true})}
                                        key={e.id}
                                        className="cursor-pointer flex justify-between items-center gap-2 py-2">
                                        <div className={"flex items-center gap-2"}>
                                    <span
                                        className="h-4 w-4 rounded-full"
                                        style={{backgroundColor: `var(--${taskStatus})`}}
                                        aria-hidden="true"
                                    />
                                            <div className="flex-row items-center gap-2">
                                                <p className="text-text font-semibold">{e.title}</p>
                                                <p className={"text-muted"}>{String(e.people).toUpperCase()}</p>
                                            </div>
                                        </div>
                                        <span
                                            className="font-semibold"
                                            style={{color: `var(--${taskStatus})`}}
                                            aria-hidden="true"
                                        >{taskStatus}</span>
                                    </div>
                                </>
                            )
                        })}
                    </div>
                )}
            </div>
        </>
    );
}