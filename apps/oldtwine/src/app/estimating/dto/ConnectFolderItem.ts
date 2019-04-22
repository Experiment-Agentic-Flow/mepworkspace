

import { ProjectFolderTypes } from './ProjectFolderTypes';

export class ConnectFolderItemDto {       

    

    static typeId: string = "5AA58A16-2782-478E-A7B8-7382D8B7A620";
    
    id?: string;
    name?: string;
    description?: string;
    itemType?: ProjectFolderTypes;
    modifiedBy?: string;
    modifiedById?: string;
    modifiedOn?: Date;
    estimateId?: number;
    estimateName?: string;
}


