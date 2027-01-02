import TopBarUnverifiedComponent from "../components/layout/TopBarUnverifiedComponent.tsx";
import JoinOrganizationComponent from "../components/organization/JoinOrganizationComponent.tsx";

export default function JoinOrganization() {
    return (
        <div className={"bg-bg h-screen w-screen"}>
            <TopBarUnverifiedComponent/>
            <div className="w-screen h-[92vh] flex justify-center">
                <div className={"flex-row h-[60%] w-[40%] pt-10 gap-5"}>
                    <div className={"border rounded border-border bg-surface flex"}>
                        <JoinOrganizationComponent goBack={true}/>
                    </div>
                </div>
            </div>
        </div>
    )
}