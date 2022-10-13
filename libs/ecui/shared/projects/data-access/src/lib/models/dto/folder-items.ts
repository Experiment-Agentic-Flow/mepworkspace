import { ProjectDto } from "./project";
import { ConnectFolderItem } from "./connect-folder-item";

export class FolderItems
{
    connectFolder: any;
    items: ConnectFolderItem[];
    parentFolders: any[];
    project: ProjectDto;
}