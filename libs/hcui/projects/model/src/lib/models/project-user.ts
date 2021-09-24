export enum ProjectUserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}

export enum ProjectUserStatus {
  ACTIVE = 'ACTIVE',
  PENDING = 'PENDING',
  REMOVED = 'REMOVED'
}

export class ProjectUser {
  email: string;
  id?: string;
  role?: ProjectUserRole;
}

export class UserResponse {
  id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  status?: ProjectUserStatus
}

export class UserDetailsResponse extends UserResponse {
  company: {
    id?: string;
    name?: string;
    website?: string;
    image?: string;
  };
  companyAdmin?: boolean;
  language?: string;
  createdOn?: string;
  modifiedOn?: string;
  podLocation?: string;
  thumbnail?: string;
  timeZone?: string;
  title?: string;
  role?: string;
  tiduuid?: string;
  viewerBackground?: {
    r: number;
    g: number;
    b: number;
    a: number;
  };
}
