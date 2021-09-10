import { ProjectUser } from "./project-user";
// NOTE: we decided to not use the tcps sdk (buggy and incomplete) however if you need a data model
// you can probably copy one from here and modify as necessary: /node_modules/trimble-connect-sdk/tcps.d.ts

export class ProjectModel {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  users: ProjectUser[] = [];
  licenseId: string;
  //crs ??
  //address ?? (see https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/CreateaNewProjectRequest)
}

export interface ProjectResponse {
  id: string;
  name: string;
  rootId: string;
  thumbnail?: string;
  location?: string;
  lastVisitedOn?: string;
  modifiedOn?: string;
  createdOn?: string;
  createdBy?: User;
  modifiedBy?: User;
  updatedOn?: string;
  updatedBy?: User;
  size?: number;
  filesCount?: number;
  foldersCount?: number;
  versionsCount?: number;
  usersCount?: number;
  description?: string;
  license?: License;
  access?: 'FULL_ACCESS' | 'NO_ACCESS';
}

export interface License {
  accounts?: Account[];
  description?: string;
  ecomAdminPortalUrl?: string;
  ecomSource?: string;
  id?: string;
  maxCollaborators?: number;
  maxForms?: number;
  maxInvites?: number;
  maxProjects?: number;
  maxStorage?: number;
  maxUsers?: number;
  mrp?: boolean;
  name?: string;
  orgName?: string;
  ownerId?: string;
  sku?: string;
  statusShare?: boolean;
  subscriptionId?: string;
  type?: string;
  upgradeLink?: string;
  usedInvites?: number;
  usedProjects?: number;
  usedStorage?: number;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: 'ACTIVE' | 'PENDING' | 'REMOVED';
}

export interface Account {
  accountId?: string;
  accountTRN?: string;
  adminPortalUrl?: string;
  name?: string;
  primary?: true;
  source?: string;
  type?: string;
}