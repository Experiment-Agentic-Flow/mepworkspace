import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createAction, props } from '@ngrx/store';

export const loadProjectDistributors = createAction(
  '[Procurement Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);

export const deleteProjectDistributor = createAction('[Procurement Projects] Delete Distributor', (relationshipId: string) => ({
  relationshipId,
}));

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
  props<{ errorMessage: any }>())
