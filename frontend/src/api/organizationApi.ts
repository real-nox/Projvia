import axios from "axios";
import type {UserOrganizations} from "../utils/GlobalTypes.ts";

const orgAPI = axios.create({baseURL: "http://localhost:5000/api/organization", withCredentials: true})

export const createOrg = async (name: string, slang: string) => {
    const result = await orgAPI.post("/create", {name, slang});
    return result.data;
};

export const getOrg: () => Promise<UserOrganizations[] | null> = async () => {
    const result = await orgAPI.get("/");
    return result.data;
};

export const getOrgMembers = async (slug: string) =>
    await orgAPI.post(`/${slug}/members`);

export const getOrganizationRequestMembers = async (slug: string) =>
    await orgAPI.post(`/${slug}/requests/members`);