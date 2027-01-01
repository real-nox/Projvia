import {api} from "./clientApi.ts";

export const updateTaskStatus = async (id: number, status: string) =>
    await api.patch(`/project/task/${id}`, {status})

export const getTaskById = async (id: number) =>
    await api.post(`/project/task/${id}`);

export const getTaskByUser = async (id: number, organizationSlug: string) =>
    await api.post(`/project/task/tasks`, { id, organizationSlug });