export interface TakeoffDataModel {
    groupId: string;
    groupOrder?: number;
    itemId: string;
    auditType: string;
    primaryPayload: string;
    secondaryPayload: string;
}

export interface TakeoffView 
{
    auditList: TakeoffDataModel[];
    takeoffRecords: string[];
    canvasRecords: string[];
    totalPrice: number;
    totalLabor: number;
    message: string;
}
