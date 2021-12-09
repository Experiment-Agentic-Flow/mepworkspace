import { ProjectUserStatus } from "./project-user-status";

export class UserResponse {
  id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  status?: ProjectUserStatus;
}
