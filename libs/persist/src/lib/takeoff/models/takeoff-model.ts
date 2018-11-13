import { AUDIT_DATA_TYPE } from "../interfaces/canvasObjects";

export interface TakeoffModel {
    groupId: string;
    auditType: AUDIT_DATA_TYPE;
    primaryPayload: string;
}