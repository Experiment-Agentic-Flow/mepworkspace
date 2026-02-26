/**
 * Represents the sidebar state for a user
 */
export interface NavigationSidebarState {
  isSidebarExpanded: boolean;
  isSidebarExpandedOverride: boolean;
}

/**
 * Map of user IDs to their navigation sidebar state
 */
export type UserNavigationSidebarMap = Record<string, NavigationSidebarState>;
