import { ProjectBaseDto } from './project-base';
import { ProjectItemTypes } from './project-item-types';

export class ProjectItemDto extends ProjectBaseDto {
    connectId: string;
    projectId: string;
    itemType: ProjectItemTypes;
    description: string;
    lastModified: Date;
    lastModifiedBy: string;
    lastModifiedById: string;
}