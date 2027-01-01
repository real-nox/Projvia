import axios from "axios";

let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => { accessToken = token; };

let onExpired = () => {};
export const setOnExpired = (fn: () => void) => { onExpired = fn; };

export const api = axios.create({baseURL: "http://localhost:5000/api", withCredentials: true});

let refreshing: Promise<void> | null = null;

export function refreshAccessToken() {
    refreshing ??= navigator.locks
        .request("auth-refresh", async () => {
            const { data } = await axios.post("/auth/refresh", null, {
                baseURL: api.defaults.baseURL,
                withCredentials: true,
            });
            setAccessToken(data.accessToken);
        })
        .finally(() => { refreshing = null; });
    return refreshing;
}

api.interceptors.request.use((config) => {
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
});

const NO_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh"];

api.interceptors.response.use(undefined, async (error) => {
    const config = error.config;

    if (error.response?.status !== 401 || config._retry || NO_REFRESH.includes(config.url))
        return Promise.reject(error);

    config._retry = true;

    try {
        await refreshAccessToken();
    } catch (refreshError) {
        const code = axios.isAxiosError(refreshError) ? refreshError?.response?.status : undefined;
        if (code === 401 || code === 403) {
            setAccessToken(null);
            onExpired();
        }
        return Promise.reject(error);
    }
    return api(config);
});
