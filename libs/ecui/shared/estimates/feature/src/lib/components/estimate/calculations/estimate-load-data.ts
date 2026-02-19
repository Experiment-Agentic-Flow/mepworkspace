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
 * Contains view-model objects (WbsHierarchy[], etc.) that have circular
 * back-references and cannot be serialised directly with JSON.stringify.
 */
export interface EstimateLoadData {
  costTypes: CostTypeDto[];
  keyQuantityTypes: KeyQuantityTypeDto[];
  wbsHierarchies: WbsHierarchy[];
  wbsEstimateIntersects: WbsEstimateIntersectDto[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  estimateItems: any[];
  projectViews: ProjectViewDto[];
  estimateTotals: TotalsPageItemDto[];
  labEqAllData: LabEqAllData;
}

/**
 * Serialisable (circular-reference-free) snapshot of `EstimateLoadData`.
 *
 * WBS view-model objects are reduced to their backing flat DTOs:
 * - `wbsTypeDtos`  — one entry per hierarchy root **and** per child type;
 *   reconstruct via `WbsHierarchy.getHierarchiesFromWbsTypeDtos(wbsTypeDtos)`.
 * - `wbsItemDtos`  — all WBS items across every hierarchy / type;
 *   apply via `WbsItem.buildHierarchy(reconstructedWbsTypes, wbsItemDtos)`.
 *
 * All other properties are already flat DTOs and map 1-to-1 to the
 * corresponding service method's return type, so wiring up mocks is trivial:
 *
 * ```typescript
 * import fixture from './estimate-load-data.json';
 * import { EstimateExportData } from './estimate-load-data';
 *
 * const data = fixture as EstimateExportData;
 *
 * costTypeService.getAllCostTypes.and.returnValue(of(data.costTypes));
 * keyQuantityTypeService.getAllKeyQuantityTypes.and.returnValue(of(data.keyQuantityTypes));
 * const hierarchies = WbsHierarchy.getHierarchiesFromWbsTypeDtos(data.wbsTypeDtos);
 * WbsItem.buildHierarchy(
 *   hierarchies.flatMap(h => h.wbsTypes), data.wbsItemDtos);
 * wbsLoadSave.getWbsHierarchies.and.returnValue(of(hierarchies));
 * wbsLoadSave.getAllWbsEstimateIntersects.and.returnValue(of(data.wbsEstimateIntersects));
 * estimateItemsService.getByEstimateId.and.returnValue(of(data.estimateItems));
 * projectViewService.getForProject.and.returnValue(of(data.projectViews));
 * estimateTotalsService.getEstimateTotalsByEstimateId.and.returnValue(of(data.estimateTotals));
 * labEqDataLoader.loadAll.and.returnValue(of(data.labEqAllData));
 * ```
 */
export interface EstimateExportData {
  /**
   * Results of `CosttypeService.getAllCostTypes()`.
   * Mock: `costTypeService.getAllCostTypes.and.returnValue(of(data.costTypes))`
   */
  costTypes: CostTypeDto[];

  /**
   * Results of `KeyQuantityTypeService.getAllKeyQuantityTypes()`.
   * Mock: `keyQuantityTypeService.getAllKeyQuantityTypes.and.returnValue(of(data.keyQuantityTypes))`
   */
  keyQuantityTypes: KeyQuantityTypeDto[];

  /**
   * Flat list of all `WbsTypeDto` records (hierarchy roots + child types)
   * from every `WbsHierarchy` returned by `WbsLoadSaveService.getWbsHierarchies()`.
   * Reconstruct via `WbsHierarchy.getHierarchiesFromWbsTypeDtos(data.wbsTypeDtos)`.
   */
  wbsTypeDtos: WbsTypeDto[];

  /**
   * Flat list of all `WbsItemDto` records across every WBS type.
   * After reconstructing hierarchies apply:
   * `WbsItem.buildHierarchy(allReconstructedWbsTypes, data.wbsItemDtos)`
   */
  wbsItemDtos: WbsItemDto[];

  /**
   * Results of `WbsLoadSaveService.getAllWbsEstimateIntersects(estimateId)`.
   * Mock: `wbsLoadSave.getAllWbsEstimateIntersects.and.returnValue(of(data.wbsEstimateIntersects))`
   */
  wbsEstimateIntersects: WbsEstimateIntersectDto[];

  /**
   * Results of `EstimateItemService.getByEstimateId(estimateId)`.
   * Mock: `estimateItemsService.getByEstimateId.and.returnValue(of(data.estimateItems))`
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  estimateItems: any[];

  /**
   * Results of `ProjectViewService.getForProject(projectId)`.
   * Mock: `projectViewService.getForProject.and.returnValue(of(data.projectViews))`
   */
  projectViews: ProjectViewDto[];

  /**
   * Results of `EstimateTotalsService.getEstimateTotalsByEstimateId(estimateId)`.
   * Mock: `estimateTotalsService.getEstimateTotalsByEstimateId.and.returnValue(of(data.estimateTotals))`
   */
  estimateTotals: TotalsPageItemDto[];

  /**
   * Results of `LabEqDataLoader.loadAll()`.
   * Mock: `labEqDataLoader.loadAll.and.returnValue(of(data.labEqAllData))`
   */
  labEqAllData: LabEqAllData;
}
