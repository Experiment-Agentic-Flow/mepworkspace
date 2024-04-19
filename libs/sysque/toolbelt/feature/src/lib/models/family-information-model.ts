/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

export class InputData {
    itemType: string;
    shape: string
    isHanger: string;
    systemName: string;
    itemPath: string;
    length: string;
    isFromEdit: boolean;
    isFromDuplicate: boolean;

    constructor(item: Item) {
        this.itemType = item.itemType;
        this.shape = item.shape;
        this.isHanger = item.isHanger;
        this.systemName = item.systemName;
        this.itemPath = item.itemPath;
        this.length = item.length;
        this.isFromEdit = item.isFromEdit;
        this.isFromDuplicate = item.isFromDuplicate;
    }
}

export enum AddFamilyInformationTypeDialog {
    NoDialog = -1,
    ConduitDialog = 0,
    CableTrayDialog,
    FieldFabDialog,
    UserCustomContentDialog,
    AddHandAndMachineBendFamilyInformationDialog,
    KickAddHandAndMachineBendFamilyInformationDialog,
    AddJunctionboxFamilyInformationDialog,
    AddDeviceEquipmentFamilyInformationDialog,
    CableTrayHangerSpecificationDialog,
    ConduitHangerSpecificationDialog

}

export interface FamilyInformationItem {
    Data: AddFamilyInformationData;
    ReturnCode: AddFamilyInformationReturnCodes;
    DialogType: AddFamilyInformationTypeDialog;
}

export interface AddFamilyInformationData
{   ServiceTypes: ServiceType[];
    ElectricalType: string;
    IsClearence: boolean
    PartType: string;
    FittingType: string;
    Angle: string;
    IsWall:boolean;
    BendType: string;
    ConnectorCount: number;
    ServiceTypeColor: string;
    LineWeight: string;
    LinePattern: string;
    Length: string;
}

export interface ServiceType {
    Id: string;
    ServiceName: string;
}

export enum AddFamilyInformationReturnCodes {
    Success = 0,
    InvalidFamilies = 1,
    NoMessage = 2
}

//Conectors data structure
export class connectorDescription{
    connector: string;
    connectsTo: string;
    notation: number;
}



