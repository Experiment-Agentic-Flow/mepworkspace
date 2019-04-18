

import { AuditChangeType } from './AuditChangeType';

export class ActivityFeedDto {       

    

    static typeId: string = "389F71A6-5E4D-4723-B688-B92658EEF776";
    
    keys?: any[];
    id?: number;
    hasValidId?: boolean;
    isDeleted?: boolean;
    entityTypeName?: string;
    entityTypeId?: string;
    entityId?: string;
    projectId?: string;
    changeType?: AuditChangeType;
    contentOwnerId?: string;
    otherInfo?: string;
    timestamp?: Date;
    entityIsDeleted: boolean;
    // Client side only
    projectName?: string;
}


