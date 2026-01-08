// *** IMPORTANT ***
// This shared/data-access model iscurrently only used by the Sandbox projects-demo component and will be dropped in the future.

/**
 * User and Permissions Models
 */

export interface ProjectPermissions {
  canEdit?: boolean;
  canDelete?: boolean;
  canView?: boolean;
  [key: string]: any;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}
