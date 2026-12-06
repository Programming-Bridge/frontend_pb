import apiClient, { cachedGet } from "./apiClient";

export interface TeamMember {
  _id?: string;
  id?: string;
  name: string;
  role: string;
  department: string;
  bio?: string;
  avatar?: string;
  skills: string[];
  experience?: string;
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
  order?: number;
  featured?: boolean;
  isActive?: boolean;
}

export interface TeamResponse {
  success: boolean;
  count?: number;
  data: TeamMember[];
  message?: string;
}

// Intentionally empty: showing placeholder people with stock photos when the API is
// unreachable would misrepresent the team. The Team page renders an empty state instead.
export const fallbackTeamMembers: TeamMember[] = [];

export const getTeamMembers = async (department?: string): Promise<TeamMember[]> => {
  try {
    const url = department && department !== "All" ? `/team?department=${encodeURIComponent(department)}` : "/team";
    const response = await cachedGet<any>(url);

    if (response && Array.isArray((response as any).data) && (response as any).data.length > 0) {
      return (response as any).data;
    }

    if (Array.isArray(response) && response.length > 0) {
      return response;
    }

    return fallbackTeamMembers;
  } catch (error) {
    console.warn("Could not fetch team from API, using fallback data:", error);
    return fallbackTeamMembers;
  }
};

export const createTeamMember = async (payload: Partial<TeamMember>): Promise<TeamMember> => {
  try {
    const response = await apiClient.post<any>("/team", payload);
    return (response as any)?.data || response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add team member";
    throw new Error(message);
  }
};

export const updateTeamMember = async (id: string, payload: Partial<TeamMember>): Promise<TeamMember> => {
  try {
    const response = await apiClient.put<any>(`/team/${id}`, payload);
    return (response as any)?.data || response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update team member";
    throw new Error(message);
  }
};

export const deleteTeamMember = async (id: string): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await apiClient.delete<any>(`/team/${id}`);
    return response as any;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete team member";
    throw new Error(message);
  }
};
