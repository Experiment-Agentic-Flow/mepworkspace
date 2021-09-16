export enum ProjectUserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}


export class ProjectUser {
    email: string;
    role: ProjectUserRole;
  }