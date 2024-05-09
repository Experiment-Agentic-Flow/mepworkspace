/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TooltipItem } from "./tooltip-item"
import { ImageDescriptionType } from "../../../../../shared/ui/src/lib/enums/image-description-type"
import { ServiceType } from "libs/sysque/toolbelt/feature/src/lib/models/family-information-model"

export interface Item {
    descriptionInstance: string
    descriptionType: string
    id: string
    isDefault: boolean
    defaultFor: string
    displayPosition: string
    position: string
    image: string
    isDisabled: boolean
    tooltipItems: TooltipItem[]
    tooltipVisible?: boolean
    specId: string

    // On mouse over properties
    name: string
    fittingType: string
    connectors: string
    shape: string
    lengthTooltip: string
    manufacturer: string
    sizeRange: string
    serviceType: string
    serviceColor: string
    bendRadius: string
    leadLength: string
    angle: string
    category: string

    //hanger properties
    unit: string
    spacing: string
    distFromFittings: string
    distFromCouplings: string
    distFromBeam: string
    diameter: string
    centerRadius: string
    depth: string
    width: string
    height: string
    errorRodLength: string
    errorHangerColor: string
    rodDiameter: string
    noOverride: boolean

    //right click context menu properties
    itemType: string
    isEditViewSettings: boolean
    isHanger: string
    isSysQueConnectOn: boolean
    offSetType: string
    bendType: string
    imageDescriptionType: ImageDescriptionType
    itemPath: string

    //for family information
    systemName: string
    isFromEdit: boolean
    isFromDuplicate: boolean

    electricalType: string
    isClearence: boolean
    partType: string
    isWall: boolean
    connectorCount: number
    serviceTypeColor: string
    lineWeight: string
    linePattern: string
    length: string;
    serviceTypes: ServiceType[];
    supportDiscipline: string;
    parameters: Parameters;
    pushParameters: string;
    material: string;
    csvName: string;
    panelCircuitChecked: boolean;
    totalBendRun: string;
    addedWireLength : string;
    IsEquipment: boolean;
}

//#region Data Project Params
export interface Parameters {
    parameters: Param[]
}
export interface Param {

    name: string
    value: string
    type: string
    category: string
    group: string
    groupParameterUnder: string
    isInstance: string
    isShared: string
    lstSizes: ParamSize[]
    isPushOption: boolean
}

export interface ParamSize {
    id: string
    value: string
}

//#endregion