import {UserAuditChangesDto} from "./UserAuditChanges";

export class UserAuditEntriesDto {

    static typeId: string = "7A418C4C-0418-4568-8C5F-AB4044505572";

    isDeleted?:boolean;
    auditEntryId:string;
    userId:string;
    userName:string;
    timeStamp?:Date;
    transactionId:string;
    description: string;
    changes?: UserAuditChangesDto[];
}
