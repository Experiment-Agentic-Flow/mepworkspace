/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IFamilyInformationItem } from "../components/add-family-information/add-family-information-types";

export class InputData {
    itemType: string;
    shape: string
    isHanger: string;
    systemName: string;
    itemPath: string;
    length: string;
    fittingType: string;
    offSetType: string;
    isFromEdit: boolean;
    isFromDuplicate: boolean;
    lineWeight: string;
    linePattern: string;
    serviceTypeColor: string;

    constructor(item: IFamilyInformationItem) {
        this.itemType = item.itemType;
        this.shape = item.shape;
        this.isHanger = item.isHanger;
        this.systemName = item.systemName;
        this.itemPath = item.itemPath;
        this.length = item.length;
        this.fittingType = item.fittingType;
        this.offSetType = item.offSetType;
        this.isFromEdit = item.isFromEdit;
        this.isFromDuplicate = item.isFromDuplicate;
        this.lineWeight = item.lineWeight;
        this.linePattern = item.linePattern;
        this.serviceTypeColor = item.serviceTypeColor;
    }
}

export enum AddFamilyInformationTypeDialog {
    NoDialog = -1,
    ConduitDialog = 0,
    CableTrayDialog = 1,
    FieldFabDialog = 2,
    UserCustomContentDialog = 3,
    HandAndMachineBendFamilyInformationDialog = 4,
    KickHandAndMachineBendFamilyInformationDialog = 5,
    JunctionBoxFamilyInformationDialog = 6,
    DeviceEquipmentFamilyInformationDialog = 7,
    HangerSpecificationDialog = 8

}

export interface FamilyInformationItem {
    Data: AddFamilyInformationData;
    ReturnCode: AddFamilyInformationReturnCodes;
    DialogType: AddFamilyInformationTypeDialog;
}

export interface AddFamilyInformationData
{   ServiceTypes: ServiceType[];
    ElectricalType: string;
    IsClearance: boolean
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
    CsvName: string;
    CenterRadius: string;
    Diameter: string;
    Height: string;
    Width: string;
    Material: string;
    PanelCircuitChecked: boolean;
    IsEquipment: boolean;
    JBoxType: string;
    Manufacturer: string;
}

export interface ServiceType {
    Id: string;
    ServiceName: string;
}

export enum AddFamilyInformationReturnCodes {
    Success = 0,
    InvalidFamilies = 1,
    NoMessage = 2,
    IdError = 3,
    NameAlreadyExistsInSystem = 4,
    NameAlreadyExistsInRevit = 5,
    FamilyAlreadyAddedInSystem = 6,
    PdfDoesNotExist = 7,
    Failed = 8
}

//Conectors data structure
export interface connectorDescription{
    connector: string;
    connectsTo: string;
    notation: number;
}



