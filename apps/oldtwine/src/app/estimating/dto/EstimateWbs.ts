

import { WbsFlags } from './WbsFlags';

export class EstimateWbsDto {       
            
    static readonly errors = {
            
        referenceLoop: "afc66c4c-34c1-414b-b100-9e7efe84318c",
    }

    static typeId: string = "500B39E6-0AF5-4BA6-913D-CF3ABD83D21E";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    code?: string;
    name?: string;
    quantity?: number;
    unit?: string;
    unitCost?: number;
    total?: number;
    wbsFlags?: WbsFlags;
    estimateId?: number;
    wbsTypeId?: number;
    parentWbsId?: number;
}


