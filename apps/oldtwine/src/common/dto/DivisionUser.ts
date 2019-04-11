

import { DivisionDto } from './Division';

export class DivisionUserDto {       

    

    static typeId: string = "a5538290-8bf6-48bf-a0c8-2b3ed97b4f94";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    divisionId?: number;
    division?: DivisionDto;
    accountId?: string;
    userId?: string;
}


