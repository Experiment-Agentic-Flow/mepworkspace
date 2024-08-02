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

export const setSelectedCategories = createAction(
  '[Assemblies] Select Categories',
  props<{ categories: ListCategories }>()
);

export const loadLists = createAction(
  '[Assemblies] Load Lists',
  props<{ categories: ListCategories, parentListId: string }>()
);

export const loadListsSuccess = createAction(
  '[Assemblies] Load Lists Success',
  props<{ lists: ContentList[] }>()
);
export const loadListsFailure = createAction('[Assemblies] Load Lists Failure', props<{ error: any }>());

// Will check for duplicates and then call createList
export const tryCreateList = createAction(
  '[Assemblies] Try Create List',
  props<{ categories: ListCategories, contentList : ContentList }>()
);

export const createList = createAction(
  '[Assemblies] Create List',
  props<{ categories: ListCategories, contentList : ContentList }>()
);
export const createListSuccess = createAction(
  '[Assemblies] Create List Success',
  props<{ categories: ListCategories, newList: ContentList }>()
);
export const createListFailure = createAction('[Assemblies] Create List Failure', props<{ error: any }>());

export const deleteAssemblyItem = createAction(
  '[Assemblies] Delete Assembly Item',
  props<{ id: string }>()
);

export const loadAssemblyItems = createAction(
  '[Assemblies] Load Assembly Items',
  props<{ selectedAssemblyId: string }>()
);
export const loadAssemblyItemsSuccess = createAction(
  '[Assemblies] Load Assembly Items Success',
  props<{ assemblyId: string, items: AssemblyItemUi[] }>()
);

export const loadAssemblyItemsFailure = createAction(
  '[Assemblies] Load Assembly Items Failure',
  props<{ error: any }>()
);

export const deleteList = createAction('[Assemblies] Delete List', props<{ listId: string }>());
export const deleteListSuccess = createAction('[Assemblies] Delete List Success', props<{ listId: string }>());
export const deleteListFailure = createAction('[Assemblies] Delete List Failure', props<{ error: any }>());

export const selectList = createAction(
  '[Assemblies] Select List',
  props<{ selectedList: ContentList; }>()
);

export const resetError = createAction('[Assemblies] Reset error');

export const selectAssembly = createAction('[Assemblies] Select Assembly', props<{ assembly: Assembly }>());

export const createAssembly = createAction('[Assemblies] Create Assembly');
export const createAssemblySuccess = createAction('[Assemblies] Create Assembly Success');
export const createAssemblyFailure = createAction('[Assemblies] Create Assembly Failure', props<{ error: any }>());

export const saveAssembly = createAction('[Assemblies] Save Assembly', props<{ name: string, assemblyItems: AssemblyItemUi[] }>());
export const saveNewAssembly = createAction('[Assemblies] Save New Assembly', props<{ name: string, assemblyItems: AssemblyItemUi[] }>());
export const saveAssemblySuccess = createAction('[Assemblies] Save Assembly Success', props<{ assembly: Assembly, itemsResponse: ItemsResponse }>());
export const saveAssemblyFailure = createAction('[Assemblies] Save Assembly Failure', props<{ error: any }>());
export const saveAssemblyEditAssembly = createAction('[Assemblies] Save Assembly Edit Assembly', props<{ replaceAssemblyRequest: ReplaceAssemblyRequest }>());
export const saveAssemblyEditAssemblySucces = createAction('[Assemblies] Save Assembly Edit Assembly Success', props<{ assembly: Assembly }>());
export const saveAssemblyItemsSuccessEditAssemblyFailure = createAction('[Assemblies] Save Assembly Items Success Edit Assembly Failure', props<{ itemsResponse: ItemsResponse }>());
export const saveAssemblyEditAssemblySuccessItemsFailure = createAction('[Assemblies] Save Assembly Edit Assembly Success Items Failure', props<{ assembly: Assembly }>());

export const addAssemblyItem = createAction('[Assemblies] Add Assembly Item', props<{ assemblyItem: AssemblyItemUi }>());

export const addAssemblyItems = createAction('[Assemblies] Add Assembly Items', props<{ assemblyItems: AssemblyItemUi[] }>());

export const updateAssemblyItem = createAction(
  '[Assemblies] Update Assembly Item',
  props<{ id: string; quantity: number }>()
);

//TODO HON-27391 - Rename after assemblyItemsEnhancements feature flag is enabled
export const updateAssemblyItemNew = createAction(
  '[Assemblies] Update Assembly Item New',
  props<{ assemblyItemUpdate: AssemblyItemUpdate }>()
);

export const searchForItems = createAction('[Assemblies] Search Items', props<{ assemblyItems: AssemblyItemUi[] }>());
export const searchForItemsSuccess = createAction('[Assemblies] Search Items Success');
export const searchForItemsFailure = createAction(
  '[Assemblies] Search Items Failure',
  props<{ error: any }>()
);

export const moveAssembly = createAction(
  '[Assemblies] Move Assembly',
  props<{ assemblyId: string; moveRequest: ReplaceAssemblyRequest }>()
);

export const moveAssemblySuccess = createAction('[Assemblies] Move Assembly Success', props<{ assemblyId: string }>());
export const moveAssemblyFailure = createAction('[Assemblies] Move Assembly Failure');

export const renameList = createAction(
  '[Assemblies] Rename List',
  props<{ selectedList: ContentList; newListDescription: string }>()
);
export const renameListSuccess = createAction(
  '[Assemblies] Rename List Success',
  props<{ editedListId: string, newListDescription: string }>()
);
export const renameListFailure = createAction('[Assemblies] Rename List Failure', props<{ error: any }>());

export const moveList = createAction(
  '[Assemblies] Move List',
  props<{ categories: ListCategories, listId: string; destinationListId: string }>()
);
export const moveListSuccess = createAction(
  '[Assemblies] Move List Success',
  props<{ categories: ListCategories, listId: string, newParentId: string }>()
);
export const moveListFailure = createAction('[Assemblies] Move List Failure');

export const addExpandedListKey = createAction(
  '[Assemblies] Add Expanded List Key',
  props<{ categories: ListCategories, listKey: string }>()
);

export const removeExpandedListKey = createAction(
  '[Assemblies] Remove Expanded List Key',
  props<{ listKey: string }>()
);

export const loadAssemblies = createAction('[Assemblies] Load Assemblies', props<{ listId: string }>());
export const loadAssembliesSuccess = createAction(
  '[Assemblies] Load Assemblies Success',
  props<{ assemblies: Assembly[] }>()
);
export const loadAssembliesFailure = createAction('[Assemblies] Load Assemblies Failure', props<{ error: any }>());

export const deleteAssembly = createAction('[Assemblies] Delete Assembly', props<{ assemblyId: string }>());
export const deleteAssemblySuccess = createAction(
  '[Assemblies] Delete Assembly Success',
  props<{ assemblyId: string }>()
);
export const deleteAssemblyFailure = createAction('[Assemblies] Delete Assembly Failure');

export const duplicateAssembly = createAction('[Assemblies] Duplicate Assembly', props<{ createAssemblyRequest: CreateAssemblyRequest }>());
export const duplicateAssemblySuccess = createAction(
  '[Assemblies] Duplicate Assembly Success',
  props<{ assembly: Assembly }>()
);
export const duplicateAssemblyFailure = createAction('[Assemblies] Duplicate Assembly Failure');

export const saveSplitterConfiguration = createAction(
  '[Assemblies] Save Splitter Configuration',
  props<{ config: SplitterConfig }>()
);
