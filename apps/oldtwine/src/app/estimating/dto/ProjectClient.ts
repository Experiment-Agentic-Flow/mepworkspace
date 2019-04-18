

import { ProjectDto } from './Project';

export class ProjectClientDto {       

    

    static typeId: string = "B97FB9E4-4F48-4C41-A981-C622D832D7D3";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    name?: string;
    address?: string;
    projects?: ProjectDto[];
}


