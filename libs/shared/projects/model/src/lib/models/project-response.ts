import { License } from './license';
import { ProjectAddress } from './project-address';
import { UserResponse } from './user-response';

export interface ProjectResponse {
  id: string;
  name: string;
  rootId: string;
  thumbnail?: string;
  location?: string;
  lastVisitedOn?: string;
  modifiedOn?: string;
  createdOn?: string;
  createdBy?: UserResponse;
  modifiedBy?: UserResponse;
  updatedOn?: string;
  updatedBy?: UserResponse;
  size?: number;
  filesCount?: number;
  foldersCount?: number;
  versionsCount?: number;
  usersCount?: number;
  description?: string;
  license?: License;
  access?: 'FULL_ACCESS' | 'NO_ACCESS';
  currentUserRole?: string;
  address?: ProjectAddress;
  startDate?: string;
  endDate?: string;
}
