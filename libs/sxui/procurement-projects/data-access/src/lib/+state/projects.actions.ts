import { RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';
import {
  AddNewBomModel,
  BomLineResponse,
  BomModel,
  CreateBomDefinitionRequest,
  ErpProjectResponse,
  JobContentsSource,
  UpdateBomLineRequest,
  BomLineInterface,
  Paginated,
  BatchResponse,
  GetBomLinesRequest,
  RefreshItemPricesRequest,
  RefreshItemResponse,
  BatchDeleteRequest,
} from '@hcworkspace/sxui/procurement-projects/model';
import { createAction, props } from '@ngrx/store';

export const selectedBomLines = createAction(
  '[Procurement Projects] Get Selected Bom Lines',
  props<{ selectedBomLines: BomLineResponse[] }>()
);

export const selectedBoms = createAction(
  '[Procurement Projects] Get Selected Boms',
  props<{ selectedBoms: BomModel[] }>()
);

export const loadBom = createAction('[Procurement Projects] Load Bom', props<{ bomId: string }>());

export const loadBomSuccess = createAction('[Procurement Projects] Load Bom Success', props<{ bom: BomModel }>());

export const loadBomFailure = createAction('[Procurement Projects] Load Bom Failure', props<{ errorMessage: any }>());

export const refreshBoms = createAction('[Procurement Projects] Refresh Boms');

export const loadBoms = createAction(
  '[Procurement Projects] Load Boms',
  props<{ projectId: string; pageNumber: number; pageSize: number }>()
);

export const loadBomsSuccess = createAction(
  '[Procurement Projects] Load Boms Success',
  props<{ boms: Paginated<BomModel> }>()
);

export const loadBomsFailure = createAction('[Procurement Projects] Load Boms Failure', props<{ errorMessage: any }>());

export const loadBomLines = createAction(
  '[Procurement Projects] Load Bom Lines',
  props<{ bomId: string; pageNumber: number; pageSize?: number }>()
);

export const loadBomLinesSuccess = createAction(
  '[Procurement Projects] Load Bom Lines Success',
  props<{ bomLines: Paginated<BomLineResponse> }>()
);

export const loadBomLinesFailure = createAction(
  '[Procurement Projects] Load Bom Lines Failure',
  props<{ errorMessage: any }>()
);

export const loadBomLinesBatch = createAction(
  '[Procurement Projects] Load Bom Lines Batch',
  props<{ request: GetBomLinesRequest }>()
);

export const loadBomLinesBatchSuccess = createAction(
  '[Procurement Projects] Load Bom Lines Batch Success',
  props<{ batchResponse: BatchResponse<BomLineResponse> }>()
);

export const loadBomLinesBatchFailure = createAction(
  '[Procurement Projects] Load Bom Lines Batch Failure',
  props<{ errorMessage: any }>()
);

export const updateBomLine = createAction(
  '[Procurement Projects] Update Bom Line',
  props<{ bomLineId: string; operations: UpdateBomLineRequest[] }>()
);

export const updateBomLineSuccess = createAction('[Procurement Projects] Update Bom Line Success');

export const updateBomLineFailure = createAction(
  '[Procurement Projects] Update Bom Line Failure',
  props<{ errorMessage: any }>()
);

export const addNewBomLines = createAction(
  '[Procurement Projects] Add New Bom Lines',
  props<{ bomId: string; value: BomLineInterface[] }>()
);

export const addNewBomLinesSuccess = createAction('[Procurement Projects] Add New Bom Lines Success');

export const addNewBomLinesFailure = createAction(
  '[Procurement Projects] Add New Bom Lines Failure',
  props<{ errorMessage: any }>()
);

export const deleteBomLines = createAction(
  '[Procurement Projects] Delete Bom Lines',
  props<{ operation: BatchDeleteRequest }>()
);

export const deleteBomLinesSuccess = createAction(
  '[Procurement Projects] Delete Bom Lines Success',
  props<{ bomLineIds: string[] }>()
);

export const deleteBomLinesFailure = createAction(
  '[Procurement Projects] Delete Bom Lines Failure',
  props<{ errorMessage: any }>()
);

export const bomSelected = createAction('[Procurement Projects] Bom Selected', (bom: BomModel) => ({ bom }));

export const bomUnloaded = createAction('[Procurement Projects] Bom Unloaded');

export const loadErpRegistrations = createAction(
  '[Distributor Integration] Load Erp Registrations',
  (distributorId: string, queryType: string) => ({ distributorId, queryType })
);

export const loadErpRegistrationsSuccess = createAction('[Distributor Integration] Load Erp Registrations Success');

export const loadErpRegistrationsFailure = createAction(
  '[Distributor Integration] Load Erp Registrations Failure',
  props<{ errorMessage: any }>()
);

export const loadErpProjects = createAction(
  '[Contrator Integration] Load Erp Projects',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadErpProjectsSuccess = createAction(
  '[Contrator Integration] Load Erp Projects Success',
  props<{ erpProjects: Paginated<ErpProjectResponse> }>()
);

export const loadErpProjectsFailure = createAction(
  '[Contrator Integration] Load Erp Projects Failure',
  props<{ errorMessage: any }>()
);

export const addNewBom = createAction('[Procurement Projects] Add New Bom', props<{ bom: AddNewBomModel }>());

export const addNewBomFailed = createAction(
  '[Procurement Projects] Add New Bom Failed',
  props<{ errorMessage: any }>()
);

export const addNewBomSuccess = createAction('[Procurement Projects] Add New Bom Success', props<{ bomId: string }>());

export const createBomDefinition = createAction(
  '[Procurement Projects] Create Bom Definition',
  (createBomDefinitionRequest: CreateBomDefinitionRequest, file: File, source: JobContentsSource) => ({
    createBomDefinitionRequest,
    file,
    source,
  })
);

export const createBomDefinitionFailed = createAction(
  '[Procurement Projects] Create Bom Definition Failed',
  props<{ errorMessage: any }>()
);

export const createBomDefinitionSuccess = createAction(
  '[Procurement Projects] Create Bom Definition Success',
  props<{ bomDefinitionId: string }>()
);
export const searchOpenedFromBomPage = createAction(
  '[Procurement Projects] Search Opened From Bom Page',
  props<{ searchOpenedFromBomPage: boolean }>()
);

export const deleteBom = createAction('[Procurement Projects] Delete Bom', props<{ bomId: string }>());

export const deleteBomSuccess = createAction('[Procurement Projects] Delete Bom Success', props<{ bomId: string }>());

export const deleteBomFailure = createAction(
  '[Procurement Projects] Delete Bom Failure',
  props<{ errorMessage: string }>()
);

export const bomImportStarted = createAction(
  '[Procurement Projects] Bom Import Started',
  props<{ bomImportStarted: boolean }>()
);

export const assignProject = createAction('[Projects] Assign Project', (bomId: string, projectId: string) => ({
  bomId,
  projectId,
}));

export const assignProjectSuccess = createAction('[Projects] Assign Project Success');

export const assignProjectFailure = createAction('[Projects] Assign Project Error', props<{ errorMessage: any }>());

export const refreshPrices = createAction(
  '[Content Pricing Manager] Refresh Prices',
  props<{ refreshItemsRequest: RefreshItemPricesRequest }>()
);

export const refreshPricesSuccess = createAction(
  '[Content Pricing Manager] Refresh Prices Success',
  props<{ pricingRequestId: string }>()
);

export const refreshPricesFailure = createAction(
  '[Content Pricing Manager] Refresh Prices Failure',
  props<{ errorMessage: string }>()
);
