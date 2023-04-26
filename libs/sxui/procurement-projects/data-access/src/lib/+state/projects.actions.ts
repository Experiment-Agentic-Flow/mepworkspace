import { BomModel, CreateBomRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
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

export const createBom = createAction('[Procurement Projects] Create Bom', (bom: CreateBomRequest) => ({ bom }));

export const createBomSuccess = createAction('[Procurement Projects] Create Bom Success', props<{ bomId: string }>());

export const createBomFailure = createAction('[Procurement Projects] Create Bom Failure', props<{ errorMessage: any }>());

export const submitFileToSignalR = createAction('[Procurement Projects] Submit Bom', (bomFile:any) => ({ bomFile }));

export const submitFileToSignalRSuccess = createAction('[Procurement Projects] Submit Bom Success', props<{ bomId: any }>());

export const submitFileToSignalRFailure = createAction('[Procurement Projects] Submit Bom Failure', props<{ errorMessage: any }>());

export const loadErpRegistrations = createAction('[Distributor Integration] Load Erp Registrations',
  (distributorId: string, queryType: string) => ({ distributorId, queryType }));

export const loadErpRegistrationsSuccess = createAction('[Distributor Integration] Load Erp Registrations Success');

export const loadErpRegistrationsFailure = createAction('[Distributor Integration] Load Erp Registrations Failure',
  props<{ errorMessage: any }>())

