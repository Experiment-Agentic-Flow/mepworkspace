export class UserAuditChangesDto {

    static typeId: string = "202231CE-3B3D-42F7-8CD7-5CFFCB1A6754";

    isDeleted:boolean;
    auditChangeId:string;
    entityType:string;
    entityId:string;
    changeType:string;
    otherCode:string;
    changeData:string;
    auditEntryId:string;
}