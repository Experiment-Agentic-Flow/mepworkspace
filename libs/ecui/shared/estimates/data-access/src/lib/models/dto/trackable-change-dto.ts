import { ChangeMethod, ChangeType } from "@hcworkspace/ecui/utils-common-model";

// TODO: Sync up w/ backend's
export class TrackableChangeDto {
    id: string;
    idOfRecord: string;
    typeIdOfRecord: string;
    changeType: ChangeType;
    changeTypeName: string;
    changeMethod: ChangeMethod;
    baseItemId: string;
    baseChangeFieldName: string;
    timeStamp: Date;
    userId: string;
    userName: string;
    fromValues: {[fieldName: string]: any};
    toValues: {[fieldName: string]: any};
    addedRecord: any;
    deletedRecord: any;
}