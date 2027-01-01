import {type ReactNode, useCallback, useEffect, useMemo, useState} from "react";
import axios from "axios";
import type {status, UserAuth} from "../utils/GlobalTypes.ts";
import { AuthContext } from "../hooks/UseAuth.tsx";
import {api, refreshAccessToken, setAccessToken, setOnExpired} from "../api/clientApi.ts";

const getError = (err: unknown, fallback: string) =>
    axios.isAxiosError(err) ? err.response?.data?.error ?? fallback : fallback

const statusFromError = (err: unknown): status => {
    const code = axios.isAxiosError(err) ? err.response?.status : undefined;
    return code === 401 || code === 403 ? "anonymous" : "error";
};

export default function AuthProvider({ children }: { children : ReactNode }) {
    const [user, setUser] = useState<UserAuth | null>(null)
    const [status, setStatus] = useState<status>("loading")

    //Fetch current user
    const fetchMe = useCallback(async () => {
        setStatus("loading");
        try {
            const { data } = await api.get<UserAuth>("/auth/me");
            setUser(data);
            setStatus("authenticated");
            return true
        } catch (err) {
            setUser(null);
            setStatus(statusFromError(err))
            return false;
        }
    }, []);

    useEffect(() => {
        setOnExpired(() => {
            setUser(null);
            setStatus("anonymous");
        });
    }, []);

    //Refresh
    useEffect(() => {
        refreshAccessToken()
            .then(fetchMe)
            .catch((err) => setStatus(statusFromError(err)))
    }, [fetchMe]);

    //Register
    const register = useCallback(async (username: string, email: string, password: string) => {
        try {
            const {data} = await api.post('/auth/register', {username, email, password});
            setAccessToken(data.accessToken);
            if (!(await fetchMe()))
                return {success: false, error: "Could not load your account"};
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
            if (!(await fetchMe()))
                return {success: false, error: "Could not load your account"};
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
            setAccessToken(null);
            setUser(null);
            setStatus("anonymous");
        }
    }, []);

    const value = useMemo(
        () => ({ status, user, register, login, logout, fetchMe }),
        [status, user, register, login, logout, fetchMe]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}