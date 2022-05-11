import { ProjectBaseDto } from './project-base';

export class ProjectArchitectDto extends ProjectBaseDto {
    static constraints = {
        name: {minLength: 3, maxLength: 256}
    };
    name: string;
}