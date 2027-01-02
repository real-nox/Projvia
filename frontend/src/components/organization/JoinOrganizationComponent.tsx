import LineComponent from "../layout/LineComponent.tsx";
import {useNavigate} from "react-router-dom";
import {type FormEvent, useState} from "react";
import {sendJoinRequestOrganization} from "../../api/organizationApi.ts";

export default function JoinOrganizationComponent({goBack}: { goBack?: boolean }) {
    const navigate = useNavigate()
    const [slug, setSlug] = useState<string>()

    const handleSubmit = (formSubmit: FormEvent) => {
        formSubmit.preventDefault()

        if (!slug) return;

        sendJoinRequestOrganization(slug)
            .then((res) => {
                if (res.data?.success) console.log(res.data)
            }).catch((err) => {
            console.log(err)
        })
        console.log(slug)
    }

    return (
        <form method="post" className={"w-full"} onSubmit={handleSubmit}>
            <div className={"flex flex-col h-full"}>
                <div className={"flex flex-col justify-around p-5 m-2"}>
                    <h1 className={"text-[2rem] text-text font-head"}>
                        Join an organization
                    </h1>
                    <p className={"text-xs text-muted"}>
                        Group your projects, invite your team and keep work moving!
                    </p>
                </div>
                <LineComponent/>
                <div className={"flex flex-row justify-start gap-1 p-2 m-2"}>
                    <div className={"w-1/3"}>
                        <label className={"text-text"} htmlFor="">Slug</label>
                    </div>
                    <div className={"w-full text-text"}>
                        <input type="text" placeholder={"slug"}
                               onInput={(e) => setSlug(e.currentTarget.value)}
                               className={"bg-surface rounded border border-border p-2 font-body w-[95%]"}/>
                        <p>The slug of your org</p>
                    </div>
                </div>
                <LineComponent/>
                <div className={"flex justify-around p-2 items-center"}>
                    {
                        goBack && (
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="text-text font-body m-2 p-2 rounded border border-border w-1/2">
                                Cancel
                            </button>
                        )
                    }
                    <button
                        type="submit"
                        className={"bg-primary text-on-primary font-body m-2 p-2 rounded border border-border w-1/2"}>Join
                        organization
                    </button>
                </div>
            </div>
        </form>
    )
}