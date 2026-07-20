import { CostCenter } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostType } from '@hcworkspace/ecui/shared/cost-types/model';
import { KeyQuantityType } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import {
  LabEqCrewDto,
  LabEqDbDto,
  LabEqRateTableDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { WbsType, WbsHierarchy } from './wbs-type.interface';

// this is an interface that should implement the collections that are in a LibraryVM
export interface ItemRowCollections {
  wbsTypes: WbsType[];
  wbsHierarchies: WbsHierarchy[];
  costCenters: CostCenter[];
  systemCostTypes: CostType[];
  keyQuantityTypes: KeyQuantityType[];
  labEqDbs: LabEqDbDto[];
  labEqCrews: LabEqCrewDto[];
  labEqFleets: LabEqCrewDto[];
  labEqLaborRateTables: LabEqRateTableDto[];
  labEqEquipmentRateTables: LabEqRateTableDto[];
  formulas: Formula[];
  units: UnitWithCode[];
}
