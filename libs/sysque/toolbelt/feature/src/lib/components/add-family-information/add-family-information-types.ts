/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item"
import { ServiceType } from "../../models/family-information-model"

export interface IFamilyInformationItem extends Item {
  isFromEdit: boolean
  isFromDuplicate: boolean
  systemName: string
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
  addedWireLength: string;
  isEquipment: boolean;
  jBoxType: string;
  familyCategoryName : string;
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
  index : number
}

export interface ParamSize {
  id: string
  value: string
}

//#endregion
