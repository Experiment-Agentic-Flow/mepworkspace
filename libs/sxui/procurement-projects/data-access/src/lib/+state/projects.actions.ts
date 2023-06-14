import { BomMetaData, BomModel, CreateBomDefinitionRequest, ErpProjectResponse, UploadBomFileResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { MyDistributor, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { createAction, props } from '@ngrx/store';

export const loadProjectDistributors = createAction(
  '[Procurement Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);

export const deleteProjectDistributor = createAction('[Procurement Projects] Delete Distributor', (relationshipId: string) => ({
  relationshipId,
}));

export const loadBom = createAction('[Procurement Projects] Load Bom', props<{ bomId: string }>());

export const loadBomSuccess = createAction('[Procurement Projects] Load Bom Success', props<{ bom: BomModel }>());

export const loadBomFailure = createAction('[Procurement Projects] Load Bom Failure', props<{ errorMessage: any }>());

export const loadBoms = createAction('[Procurement Projects] Load Boms', (projectId: string) => ({ projectId }));

export const loadBomsSuccess = createAction('[Procurement Projects] Load Boms Success', props<{ boms: BomModel[] }>());

export const loadBomsFailure = createAction('[Procurement Projects] Load Boms Failure', props<{ errorMessage: any }>());

export const loadBomLinesSuccess = createAction('[Procurement Projects] Load Bom Lines Success');

export const bomSelected = createAction('[Procurement Projects] Bom Selected', (bom: BomModel) => ({ bom }));

export const bomUnloaded = createAction('[Procurement Projects] Bom Unloaded');

export const loadErpRegistrations = createAction('[Distributor Integration] Load Erp Registrations',
  (distributorId: string, queryType: string) => ({ distributorId, queryType }));

export const loadErpRegistrationsSuccess = createAction('[Distributor Integration] Load Erp Registrations Success');

export const loadErpRegistrationsFailure = createAction('[Distributor Integration] Load Erp Registrations Failure',
  props<{ errorMessage: any }>());

export const loadErpProjects = createAction(
  '[Contrator Integration] Load Erp Projects',
  props<{ pageNumber: number; pageSize: number }>()
);

export const loadErpProjectsSuccess = createAction(
  '[Contrator Integration] Load Erp Projects Success',
  props<{ erpProjects: Paginated<ErpProjectResponse> }>()
);

export const loadErpProjectsFailure = createAction('[Contrator Integration] Load Erp Projects Failure',
  props<{ errorMessage: any }>()
);

export const createBomDefinition = createAction('[Procurement Projects] Create Bom Definition', (createBomDefinitionRequest: CreateBomDefinitionRequest) => ({
  createBomDefinitionRequest
}));

export const createBomDefinitionFailed = createAction('[Procurement Projects] Create Bom Definition Failed', props<{ errorMessage: any }>());

export const createBomDefinitionSuccess = createAction('[Procurement Projects] Create Bom Definition Success', props<{ bomDefinitionId: any }>());

export const getBomFileUploadUrl = createAction('[Procurement Projects] Get Bom File Upload', (applicationName: string) => ({
  applicationName
}));

export const getBomFileUploadUrlFailed = createAction('[Procurement Projects] Get Bom File Upload Failed', props<{ errorMessage: any }>());

export const getBomFileUploadUrlSuccess = createAction('[Procurement Projects] Get Bom File Upload Success', props<{ bomUploadResponse: UploadBomFileResponse }>());

export const uploadBomFile = createAction('[Procurement Projects] Upload Bom File', (url: string, bomMetaData: BomMetaData, fileName: string) => ({
  url,
  bomMetaData,
  fileName
}));

export const uploadBomFileFailed = createAction('[Procurement Projects] Upload Bom File Failed', props<{ errorMessage: any }>());

export const uploadBomFileSuccess = createAction('[Procurement Projects] Upload Bom File Success');


