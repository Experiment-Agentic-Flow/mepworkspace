import { AuditTrailRecord } from "./takeoffObjects";
import { CanvasObject } from "@hcworkspace/data-models/estimate-models";

export interface TakeoffDataModel {
    groupId: string;
    groupOrder?: number;
    itemId: string;
    auditType: string;
    primaryPayload: string;
    secondaryPayload: string;
}

export interface TakeoffViewModel {
  groupId: string;
  groupOrder?: number;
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

export interface UniqueTakeoffs
{
  fittingEntryId: string;
  unitPrice: number;
  unitLabor: number;
}
export interface LatestCustomSizeCreated{
  isCustomSizeCreated: boolean,
  customSize: string
}

