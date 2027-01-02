import React from "react";

export type Role = "owner" | "admin" | "manager" | "employee"

export interface UserAuth {
    id: number
    username: string
    email: string
    id_org: number,
    role: Role,
    isActivated: boolean
}

export interface Organizations {
    id: number
    name: string
    slang: string
    capital?: number
    created_at: Date
}

export interface UserOrganizations {
    id_user: number
    id_org: number
    name: string
    slang: string
    role: Role
    active_at: Date
    created_at: Date
}

export interface Projects {
    project_id: number
    org_id: number
    label: string
    description: string | null
    due_to: string
    created_at: string
    updated_at: string | null
}

export interface Project {
    project_id: number
    label: string
    description: string | null
    due_to: string
    created_at: string
    updated_at: string | null
    tasks: Task[] | null
}

export interface Task {
    id: number
    title: string
    description: string
    user_id: number
    username?: string
    project_id: number
    status: taskStatus
    updated_at: string
    created_at: string
    due_to: string
}

export type taskStatus = "todo" | "ongoing" | "completed"

export type PageState = "loading" | "ready" | "notfound" | "error";

export interface columnsTasks {
    label: string
    value: taskStatus,
    color: string
}

export interface StatusTasks {
    value: taskStatus,
    color: string
}

export type JoinStatus = "active" | "pending" | "declined"

export interface ModalLayoutProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title: string
    description?: string
    size?: string
    height?: string
}

export type Member = { id: number; username: string, role: Role };

export interface Members {
    id: number
    username: string
    role: Role
    email: string
    status: JoinStatus
    joined_at: string
}

export type NewProject = {
    title: string;
    description: string;
    dueTo: string | null;
    memberIds: number[];
    orgId: number
};

export type status = "loading" | "error" | "anonymous" | "authenticated"

export interface listBarOptions {
    id: string,
    label: string;
    icon: React.ReactNode
    to: string,
    roles: Role[]
}

export interface listBarSettingsOptions {
    id: SettingsOptions,
    label: string;
    icon: React.ReactNode
}

export type SettingsOptions = 'account' | 'appearance'
export type Themes = "light" | "dark" | "forest" | "office"

export interface ThemeContextType {
    theme: Themes;
    setTheme: React.Dispatch<React.SetStateAction<Themes>>;
    toggleTheme: (theme: Themes) => void;
}