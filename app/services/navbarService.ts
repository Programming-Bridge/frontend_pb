import apiClient, { cachedGet } from "./apiClient";

import { DEFAULT_NAV_ITEMS, type NavItem } from "@/app/data/navItems";

export { DEFAULT_NAV_ITEMS };
export type { NavItem, NavDropdownItem } from "@/app/data/navItems";

export const getNavbar = async (): Promise<NavItem[]> => {
  try {
    const response = await cachedGet<any>("/navbar");
    if (Array.isArray(response) && response.length > 0) {
      return response;
    }
    if (response && Array.isArray((response as any).data) && (response as any).data.length > 0) {
      return (response as any).data;
    }

    return DEFAULT_NAV_ITEMS;
  } catch (error) {
    console.warn("Could not fetch navbar items from API, fallback will be used:", error);
    return DEFAULT_NAV_ITEMS;
  }
};

