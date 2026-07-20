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
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { createAction, props } from '@ngrx/store';

export const setSelectedCategories = createAction(
  '[Assemblies] Select Categories',
  props<{ categories: ListCategories }>()
);

export const deleteAssemblyItem = createAction(
  '[Assemblies] Delete Assembly Item',
  props<{ id: string; assemblyCategory: string }>()
);

export const loadAssemblyItems = createAction(
  '[Assemblies] Load Assembly Items',
  props<{ selectedAssemblyId: string; assemblyCategory: string }>()
);
export const loadAssemblyItemsSuccess = createAction(
  '[Assemblies] Load Assembly Items Success',
  props<{ assemblyId: string; items: AssemblyItemUi[]; assemblyCategory: string }>()
);

export const loadAssemblyItemsFailure = createAction(
  '[Assemblies] Load Assembly Items Failure',
  props<{ error: any }>()
);

export const selectList = createAction('[Assemblies] Select List', props<{ selectedList: ContentList }>());

export const resetError = createAction('[Assemblies] Reset error');

export const selectAssembly = createAction('[Assemblies] Select Assembly', props<{ assembly: Assembly }>());

export const createAssembly = createAction('[Assemblies] Create Assembly', props<{ assemblyCategory: string }>());
export const createAssemblySuccess = createAction('[Assemblies] Create Assembly Success');
export const createAssemblyFailure = createAction('[Assemblies] Create Assembly Failure', props<{ error: any }>());

export const saveAssembly = createAction(
  '[Assemblies] Save Assembly',
  props<{ name: string; assemblyItems: AssemblyItemUi[]; assemblyType?: AssemblyType; assemblyCategory: string }>()
);

export const saveNewAssembly = createAction(
  '[Assemblies] Save New Assembly',
  props<{ name: string; assemblyCategory: string; assemblyItems: AssemblyItemUi[]; assemblyType?: AssemblyType }>()
);

export const saveAssemblySuccess = createAction(
  '[Assemblies] Save Assembly Success',
  props<{ assembly: Assembly; itemsResponse: ItemsResponse }>()
);

export const saveAssemblyFailure = createAction('[Assemblies] Save Assembly Failure', props<{ error: any }>());

export const saveAssemblyEditAssembly = createAction(
  '[Assemblies] Save Assembly Edit Assembly',
  props<{ replaceAssemblyRequest: ReplaceAssemblyRequest; assemblyCategory: string }>()
);

export const saveAssemblyEditAssemblySucces = createAction(
  '[Assemblies] Save Assembly Edit Assembly Success',
  props<{ assembly: Assembly }>()
);

export const saveAssemblyItemsSuccessEditAssemblyFailure = createAction(
  '[Assemblies] Save Assembly Items Success Edit Assembly Failure',
  props<{ itemsResponse: ItemsResponse }>()
);

export const saveAssemblyEditAssemblySuccessItemsFailure = createAction(
  '[Assemblies] Save Assembly Edit Assembly Success Items Failure',
  props<{ assembly: Assembly }>()
);

export const addSearchItem = createAction(
  '[Assemblies] Add Search Item',
  props<{ item: any; assemblyCategory: string }>()
);

export const addSearchedAssemblyItems = createAction(
  '[Assemblies] Add Searched Assembly Items',
  props<{ item: any }>()
);

export const addSearchedAssemblyItemsSuccess = createAction(
  '[Assemblies] Add Searched Assembly Items Success',
  props<{ assemblyItems: AssemblyItemUi[] }>()
);

export const addSearchItemSuccess = createAction(
  '[Assemblies] Add Assembly Item Success',
  props<{ assemblyItem: AssemblyItemUi }>()
);

export const addAssemblyItems = createAction(
  '[Assemblies] Add Assembly Items',
  props<{ assemblyItems: AssemblyItemUi[] }>()
);

export const updateAssemblyItem = createAction(
  '[Assemblies] Update Assembly Item',
  props<{ assemblyItemUpdate: AssemblyItemUpdate }>()
);

export const searchForItems = createAction('[Assemblies] Search Items', props<{ assemblyItems: AssemblyItemUi[] }>());
export const searchForItemsSuccess = createAction('[Assemblies] Search Items Success');
export const searchForItemsFailure = createAction('[Assemblies] Search Items Failure', props<{ error: any }>());

export const loadAssemblies = createAction('[Assemblies] Load Assemblies', props<{ listId: string }>());
export const loadAssembliesSuccess = createAction(
  '[Assemblies] Load Assemblies Success',
  props<{ assemblies: Assembly[] }>()
);
export const loadAssembliesFailure = createAction('[Assemblies] Load Assemblies Failure', props<{ error: any }>());

export const deleteAssembly = createAction(
  '[Assemblies] Delete Assembly',
  props<{ assemblyId: string; assemblyCategory: string }>()
);
export const deleteAssemblySuccess = createAction(
  '[Assemblies] Delete Assembly Success',
  props<{ assemblyId: string }>()
);
export const deleteAssemblyFailure = createAction('[Assemblies] Delete Assembly Failure');

export const duplicateAssembly = createAction(
  '[Assemblies] Duplicate Assembly',
  props<{ createAssemblyRequest: CreateAssemblyRequest }>()
);
export const duplicateAssemblySuccess = createAction(
  '[Assemblies] Duplicate Assembly Success',
  props<{ assembly: Assembly }>()
);
export const duplicateAssemblyFailure = createAction('[Assemblies] Duplicate Assembly Failure');

export const saveSplitterConfiguration = createAction(
  '[Assemblies] Save Splitter Configuration',
  props<{ config: SplitterConfig }>()
);

export const moveAssembly = createAction(
  '[Assemblies] Move Assembly',
  props<{ assemblyId: string; lowerBoundId?: string; upperBoundId?: string; destinationListId?: string }>()
);

export const moveAssemblySuccess = createAction('[Assemblies] Move Assembly Success');

export const moveAssemblyToDifferentListSuccess = createAction(
  '[Assemblies] Move Assembly To Different List Success',
  props<{ assemblyId: string }>()
);

export const moveAssemblyFailure = createAction('[Assemblies] Move Assembly Failure');

export const showOrderedContent = createAction('[Assemblies] Show ordered content');

export const isDesignationInUseSuccess = createAction(
  '[Assemblies] Is Designation In Use Success',
  props<{ inUse: boolean }>()
);

export const loadDesignations = createAction(
  '[Assemblies] Load Designations', 
  props<{ listId: string }>()
);

export const loadDesignationsSuccess = createAction(
  '[Assemblies] Load Designations Success',
  props<{ assemblies: Assembly[]; selectedDesignationInUse: boolean }>()
);

export const loadDesignationsFailure = createAction(
  '[Assemblies] Load Designations Failure', 
  props<{ error: any }>()
);
