import { ProjectBaseDto } from './project-base';

export class ProjectConfigurationDto extends ProjectBaseDto {
    canPickConnectProject: boolean;
    canMapFolderNames: boolean;
    // Item type-folder name map
    mappedFolderNames: {[type: string]: string};
}