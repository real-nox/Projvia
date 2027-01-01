import type {NewProject, UserOrganizations} from "../utils/GlobalTypes.ts";
import {api} from "./clientApi.ts";

export const getOrgProjectsByUser = async (organizationUser: UserOrganizations) =>
    await api.post("/organization/projects/", organizationUser)

export const getProjectById = async (id: number) =>
    await api.post(`/organization/projects/${id}`)

export const createProject = async (projectInfo: NewProject) =>
    await api.post("/organization/projects/create", projectInfo);