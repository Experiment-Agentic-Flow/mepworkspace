import { ProjectBaseDto } from './project-base';

export class ProjectTypeDto extends ProjectBaseDto {
    static constraints = {
        name: {maxLength: 128}
    };
    name: string;
}