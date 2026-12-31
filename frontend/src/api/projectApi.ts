import type {NewProject, UserOrganizations} from "../utils/GlobalTypes.ts";
import axios from "axios";

const projectsApi = axios.create({baseURL: "http://localhost:5000/api/organization/projects", withCredentials: true});

export const getOrgProjectsByUser = async (organizationUser: UserOrganizations) =>
    await projectsApi.post("/", organizationUser)

export const getProjectById = async (id: number) =>
    await projectsApi.post(`/${id}`)

export const createProject = async (projectInfo: NewProject) =>
    await projectsApi.post("/create", projectInfo);