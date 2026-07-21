import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { KeyQuantityTypeDto } from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import {
  WbsHierarchy,
  WbsEstimateIntersectDto,
  WbsTypeDto,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsItemDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { ProjectViewDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { TotalsPageItemDto } from '../../../data/totalspageitemdto';
import { LabEqAllData } from '@hcworkspace/ecui/shared/labor-equip-databases/feature';

/**
 * The raw forkJoin result shape from `loadEstimateData`.
 */
export interface EstimateLoadData {
  costTypes: CostTypeDto[];
  keyQuantityTypes: KeyQuantityTypeDto[];

  // WBS hierarchies with nested types and items, as returned by `WbsLoadSaveService.getWbsHierarchies()`.
  // This object is used when exporting "real" UI estimates to a file, but is not serialized directly.
  // It will be split in wbsItemDtos and wbsTypeDtos for the serializable EstimateExportData.
  wbsHierarchies: WbsHierarchy[];
  wbsTypeDtos: WbsTypeDto[];
  wbsItemDtos: WbsItemDto[];

  wbsEstimateIntersects: WbsEstimateIntersectDto[];
  estimateItems: any[];
  projectViews: ProjectViewDto[];
  estimateTotals: TotalsPageItemDto[];
  labEqAllData: LabEqAllData;
}
