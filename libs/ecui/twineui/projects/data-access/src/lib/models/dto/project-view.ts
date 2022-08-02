import { ProjectBaseDto } from './project-base';

export class ProjectViewDto extends ProjectBaseDto {
    projectId: string;
    value: string;
}