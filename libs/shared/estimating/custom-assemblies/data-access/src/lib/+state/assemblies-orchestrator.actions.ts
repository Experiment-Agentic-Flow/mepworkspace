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
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { createAction, props } from '@ngrx/store';

export const orchestrateUpdateAssembly = createAction(
  '[Assemblies Orchestrator] Edit Assembly',
  props<{ assembly: Assembly }>()
);

export const startUpdateAssembly = createAction(
  '[Assemblies Orchestrator] Start Edit Assembly',
  props<{ name: string, assemblyItems: AssemblyItemUi[], assemblyCategory: string, assemblyType: AssemblyType }>()
);

export const updateAssemblyStarted = createAction(
  '[Assemblies Orchestrator] Edit Assembly Started'
);

export const updateAssemblySuccess = createAction(
  '[Assemblies Orchestrator] Edit Assembly Success'
);

export const updateAssemblyFailed = createAction(
  '[Assemblies Orchestrator] Edit Assembly Failed',
  props<{ errorMessage: string }>()
);

