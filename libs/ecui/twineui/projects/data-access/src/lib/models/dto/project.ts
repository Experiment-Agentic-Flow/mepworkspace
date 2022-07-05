import { SafeUrl } from "@angular/platform-browser";
import { ProjectBaseDto } from './project-base';
import { ProjectItemTypes } from "./project-item-types";

export class ProjectDto extends ProjectBaseDto {
    static constraints = {
        name: {maxLength: 150, minLength: 3},
        code: {maxLength: 65},
        location: {maxLength: 256},
        //size: {maxLength: 15}, size is a number, we don't need an explicit value here.  The TextInput does all number validation for you.
        //duration: {maxLength: 120}, duration is a number, we don't need an explicit value here.  The TextInput does all number validation for you.  Not sure what this 120 was about!
        clientName: {maxLength: 256},
        clientLocation: {maxLength: 256},
        architectName: {maxLength: 256},         
    };

    connectId: string;
    rootFolderId: string;
    isPersonal: boolean;
    name: string;
    code: string;
    projectTypeId: string;

    lastModified: Date;
    lastModifiedBy: string;
    created: Date;
    createdBy: string;
    owner: string;
    
    location: string;
    projectArchitectId: string;
    projectClientId: string;
    startDate: Date;
    duration: number;
    size: number;
    unit: string;

    // For UI to store safe URL formatted from thumbnail's Blob
    thumbnailUrl: SafeUrl;
}

export class ProjectToCreate extends ProjectDto {
    pickedConnectProjectId: string;
    mappedFolderNames: {[name: string]: string;}
}

export class UpdateItemDesc {
    projectId: string;
    connectId: string;
    value: string;
    itemType: ProjectItemTypes;
}