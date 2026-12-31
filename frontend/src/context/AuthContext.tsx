import {type ReactNode, useCallback, useEffect, useMemo, useState} from "react";
import axios from "axios";
import type {status, UserAuth} from "../utils/GlobalTypes.ts";
import { AuthContext } from "../hooks/UseAuth.tsx";
import {api, setAccessToken, setOnExpired} from "../api/clientApi.ts";

const getError = (err: unknown, fallback: string) =>
    axios.isAxiosError(err) ? err.response?.data?.error ?? fallback : fallback

export default function AuthProvider({ children }: { children : ReactNode }) {
    const [accessKey, setAccessKey] = useState<string | null>(null)
    const [user, setUser] = useState<UserAuth | null>(null)
    const [status, setStatus] = useState<status>("loading")

    //Fetch current user
    const fetchMe = useCallback(async () => {
        setStatus("loading");
        try {
            const { data } = await api.get<UserAuth>("/auth/me");
            setUser(data);
            setStatus("authenticated");
        } catch (err) {
            setUser(null);
            const code = axios.isAxiosError(err) ? err.response?.status : undefined;
            setStatus(code === 401 || code === 403 ? "anonymous" : "error");
        }
    }, []);

    useEffect(() => {
        setOnExpired(() => {
            setUser(null);
            setAccessKey(null);
            setStatus("anonymous");
        });
    }, []);

    //Refresh
    useEffect(() => {
        api.post("/auth/refresh")
            .then(({data}) => {
                setAccessToken(data.accessToken);
                setAccessKey(data.accessToken);
            })
            .catch(() => setAccessToken(null))
            .finally(() => fetchMe());
    }, [fetchMe]);

    //Register
    const register = useCallback(async (username: string, email: string, password: string) => {
        try {
            const {data} = await api.post('/auth/register', {username, email, password});
            setAccessToken(data.accessToken);
            setAccessKey(data.accessToken);
            await fetchMe()
            return {success: true, error: ""};
        } catch (err) {
            return {success: false, error: getError(err, "Registration failed")};
        }
    }, [fetchMe])

    //Login
    const login = useCallback(async (email: string, password: string) => {
        try {
            const {data} = await api.post('/auth/login', {email, password});
            setAccessToken(data.accessToken);
            setAccessKey(data.accessToken);
            await fetchMe();
            return {success: true, error: ""};
        } catch (err) {
            return {success: false, error: getError(err, "Login failed")};
        }
    }, [fetchMe])

    //Logout
    const logout = useCallback(async () => {
        try {
            await api.post("/auth/logout");
        } finally {
            setAccessKey(null);
            setUser(null);
            setStatus("anonymous");
        }
    }, []);

    const value = useMemo(
        () => ({ status, user, accessKey, register, login, logout, fetchMe }),
        [status, user, accessKey, register, login, logout, fetchMe]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}