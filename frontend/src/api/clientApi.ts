import axios from "axios";

let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => { accessToken = token; };

export const api = axios.create({baseURL: "http://localhost:5000/api", withCredentials: true});

api.interceptors.request.use((config) => {
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
});

let onExpired = () => {};
export const setOnExpired = (fn: () => void) => { onExpired = fn; };

let refreshing: Promise<void> | null = null;

api.interceptors.response.use(undefined, async (error) => {
    const config = error.config;

    if (error.response?.status !== 401 || config._retry || config.url?.startsWith("/auth/"))
        return Promise.reject(error);

    config._retry = true;

    refreshing ??= api.post("/auth/refresh")
        .then(({data}) => setAccessToken(data.accessToken))
        .finally(() => { refreshing = null; });

    try {
        await refreshing;
    } catch {
        setAccessToken(null);
        onExpired();
        return Promise.reject(error);
    }
    return api(config);
});
