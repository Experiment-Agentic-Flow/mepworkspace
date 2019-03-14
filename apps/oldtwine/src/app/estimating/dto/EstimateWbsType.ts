

import { WbsTypeFlags } from './WbsTypeFlags';

export class EstimateWbsTypeDto {       

    // TODO: Remove when not needed
    static sampleFlatWbsTypeNames = ["Job Cost Phase", "Material Class", "Test1", "Test2", "Test3", "Test4", "Test5", "Test6"];
    static sampleHierWbsTypeNames = [["CSI 3-Level", "Division", "Major Section", "Minor Section"], ["CSI 4-Level", "CSI 4-Level - Level 1", "CSI 4-Level - Level 2", "CSI 4-Level - Level 3", "CSI 4-Level - Level 4"   ]];
            
    static readonly errors = {
            
        referenceLoop: "42b99fc4-6ca1-41aa-a0c9-cff186619a98",
    }

    static typeId: string = "64145EAA-E1B7-42BA-B2C2-50FCFE0DCE02";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    name?: string;
    code?: string;
    wbsTypeFlags?: WbsTypeFlags;
    estimateId?: number;
    parentWbsTypeId?: number;
}


