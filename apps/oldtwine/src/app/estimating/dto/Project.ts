

import { ProjectTypeDto } from './ProjectType';
import { ProjectArchitectDto } from './ProjectArchitect';
import { ProjectClientDto } from './ProjectClient';
import { EstimateDto } from './Estimate';

export class ProjectDto {       

    

    static typeId: string = "5F7712B8-E116-4BA9-8FA6-8C47AC95632C";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    connectId?: string;
    name?: string;
    code?: string;
    owner?: string;
    ownerId?: string;
    projectTypeId?: number;
    projectType?: ProjectTypeDto;
    location?: string;
    architectId?: number;
    architect?: ProjectArchitectDto;
    startDate?: Date;
    duration?: number;
    clientId?: number;
    client?: ProjectClientDto;
    size?: number;
    unit?: string;
    modifiedBy?: string;
    modifiedOn?: Date;
    createdBy?: string;
    createdOn?: Date;
    isPersonal?: boolean;
    estimates?: EstimateDto[];
}


