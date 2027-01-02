import type {Role, UserOrganizations} from "../utils/GlobalTypes.ts";
import {api} from "./clientApi.ts";

export const createOrg = async (name: string, slang: string) => {
    const result = await api.post("/organization/create", {name, slang});
    return result.data;
};

export const getOrg: () => Promise<UserOrganizations[] | null> = async () => {
    const result = await api.get("/organization/");
    return result.data;
};

export const getOrgMembers = async (slug: string) =>
    await api.post(`organization/${slug}/members`);

export const getOrganizationRequestMembers = async (slug: string) =>
    await api.post(`/organization/${slug}/requests/members`);

export const sendJoinRequestOrganization = async (slug: string) =>
    await api.post(`/organization/${slug}/requests/join`);

export const acceptJoinRequestOrganization = async (slug: string, user_id: number) =>
    await api.post(`/organization/${slug}/requests/${user_id}/accept`);

export const declineJoinRequestOrganization = async (slug: string, user_id: number) =>
    await api.post(`/organization/${slug}/requests/${user_id}/decline`);

export const removeOrganizationMember = async (slug: string, user_id: number) =>
    await api.post(`/organization/${slug}/members/${user_id}/remove`);

export const addOrganizationMember = async (slug: string, email: string, role: string) =>
    await api.post(`/organization/${slug}/members/add`, {email, role});

export const updateOrganizationMemberRole = async (slug: string, user_id: number, role: Role) =>
    await api.patch(`/organization/${slug}/members/${user_id}/role`, {role: role.toUpperCase()});
