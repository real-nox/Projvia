import {type SubmitEvent, useState} from "react"
import {useAuth} from "../../hooks/UseAuth.tsx";
import {Eye, EyeClosed} from "lucide-react";

export default function LoginFormComponent({setEmail, setPassword, email, password}: {
    setEmail: (text: string) => void,
    setPassword: (text: string) => void,
    email: string,
    password: string
}) {
    const {login} = useAuth()

    const [error, setError] = useState<string>()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showPwd, setShowPwd] = useState<boolean>(false)

    const LoginSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError("")
        setIsSubmitting(true)

        try {
            const response = await login(email, password)
            if (!response.success) {
                setError(response.error || "Login failed")
            }
        } catch {
            setError("Something went wrong, please try again")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="h-screen flex justify-center items-center w-1/2">
            <form method="post" onSubmit={(e) => LoginSubmit(e)}>
                <div className="flex flex-col gap-3 w-[28vw]">
                    <div className="flex flex-col gap-2">
                        <h1 className={"font-head text-[70px] text-text"}>Login In</h1>
                    </div>
                    {error && (
                        <div className="flex flex-col gap-1 text-center">
                            <p className="text-[20px] text-danger font-head">{error}</p>
                        </div>
                    )}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="email" className={"text-text font-body"}>Email</label>
                        <input id="email" className="text-muted bg-surface rounded border border-border p-2 font-body"
                               type="email" placeholder="rayane.sirri@uit.ac.ma"
                               onInput={(e) => setEmail(e.currentTarget.value)}/></div>
                    <div className="flex flex-col gap-2">
                        <label htmlFor="password" className="text-text font-body">Password</label>
                        <div
                            className="flex items-center bg-surface rounded border border-border p-2 focus-within:outline-1 focus-within:outline-solid focus-within:outline-text has-[input:-webkit-autofill]:bg-[#e8f0fe]">
                            <input
                                id="password"
                                className="flex-1 min-w-0 text-muted bg-surface outline-0 font-body autofill:shadow-[inset_0_0_0_1000px_#e8f0fe] autofill:[-webkit-text-fill-color:#000]"
                                type={showPwd ? "text" : "password"}
                                placeholder="••••••••••••"
                                autoComplete="current-password"
                                required
                                onInput={(e) => setPassword(e.currentTarget.value)}
                            />
                            <button
                                type="button"
                                aria-label={showPwd ? "Hide password" : "Show password"}
                                className="text-text cursor-pointer [input:-webkit-autofill~&]:text-black"
                                onClick={() => setShowPwd(!showPwd)}
                            >
                                {showPwd ? <EyeClosed/> : <Eye/>}
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col pt-2">
                        <button disabled={isSubmitting} type="submit"
                                className="text-on-primary bg-primary p-2 px-4.5 rounded border border-transparent font-body cursor-pointer enabled:hover:bg-muted transition duration-500">
                            Sign in
                        </button>
                    </div>
                    <div className="flex flex-col pt-2">
                        <span className={"text-muted text-sm"}>New to Projvia? <a href="/register"
                                                                                  className={"underline text-primary"}> Create a new account?</a> </span>
                    </div>
                </div>
            </form>
        </div>
    )
}