import { ProjectUser } from "./project-user";

export class ProjectModel {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  users: ProjectUser[];
  licenseId: string;
  //crs ??
  //address ?? (see https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/CreateaNewProjectRequest)
}
