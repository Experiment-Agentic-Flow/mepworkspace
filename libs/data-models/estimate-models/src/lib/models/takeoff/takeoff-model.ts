import { CanvasObject } from "@hcworkspace/canvas";
import { AuditTrailRecord } from "./takeoffObjects";

export interface TakeoffDataModel {
    groupId: string;
    itemId: string;
    auditType: string;
    primaryPayload: string;
    secondaryPayload: string;
}

export interface TakeoffViewModel {
  groupId: string;
  itemId: string;
  auditType: string;
  primaryPayload: CanvasObject[];
  secondaryPayload?: AuditTrailRecord;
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

