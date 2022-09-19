import { ProjectDto } from "./project";
import { ConnectFolderItem } from "./connect-folder-item";

export class ProjectDetails
{
    // May not needed if getting from cache
    project: ProjectDto;
    // User's role in the project: Admin or member
    userRole: string;
    // Files and folders inside project's root folder
    items: ConnectFolderItem[];
}