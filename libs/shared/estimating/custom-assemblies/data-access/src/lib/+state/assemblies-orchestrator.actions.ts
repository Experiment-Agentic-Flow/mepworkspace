import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import {
  Assembly,
  AssemblyItemUi,
  ContentList,
  SplitterConfig,
  ListCategories,
  ReplaceAssemblyRequest,
  CreateAssemblyRequest,
  ItemsResponse,
  AssemblyItemUpdate,
  AssemblyOrchestrationRequest,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { createAction, props } from '@ngrx/store';

export const orchestrateUpdateAssembly = createAction(
  '[Assemblies Orchestrator] Update Assembly',
  props<{ assemblyRequest: AssemblyOrchestrationRequest }>()
);

export const startUpdateAssembly = createAction(
  '[Assemblies Orchestrator] Start Update Assembly',
  props<{ assemblyRequest: AssemblyOrchestrationRequest }>()
);

export const updateAssemblyStarted = createAction(
  '[Assemblies Orchestrator] Update Assembly Started'
);

export const updateAssemblySuccess = createAction(
  '[Assemblies Orchestrator] Update Assembly Success',
  props<{ assembly: Assembly, itemsResponse: ItemsResponse, transactionId: string }>()
);

export const updateAssemblyFailed = createAction(
  '[Assemblies Orchestrator] Update Assembly Failed',
  props<{ errorMessage: string, transactionId: string }>()
);

