import {
  Assembly,
  AssemblyItem,
  ContentList,
  MeasureType,
  SplitterConfig,
  TopazItem,
  ListCategories,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { createAction, props } from '@ngrx/store';

export const setSelectedCategories = createAction(
  '[Assemblies_new] Select Categories',
  props<{ categories: ListCategories }>()
);

export const loadLists = createAction(
  '[Assemblies_new] Load Lists',
  props<{ categories: ListCategories, parentListId: string }>()
);

export const loadListsSuccess = createAction(
  '[Assemblies_new] Load Lists Success',
  props<{ lists: ContentList[] }>()
);
export const loadListsFailure = createAction('[Assemblies_new] Load Lists Failure', props<{ error: any }>());

// Will check for duplicates and then call createList
export const tryCreateList = createAction(
  '[Assemblies_new] Try Create List',
  props<{ categories: ListCategories, contentList : ContentList }>()
);

export const createList = createAction(
  '[Assemblies_new] Create List',
  props<{ categories: ListCategories, contentList : ContentList }>()
);
export const createListSuccess = createAction(
  '[Assemblies_new] Create List Success',
  props<{ categories: ListCategories, newList: ContentList }>()
);
export const createListFailure = createAction('[Assemblies_new] Create List Failure', props<{ error: any }>());

export const addAssemblyItemIn3D = createAction('[Assemblies_new] Add Assembly Item In 3D', props<{ item: TopazItem }>());
export const addAssemblyItemIn3DSuccess = createAction('[Assemblies_new] Add Assembly Item In 3D Success');
export const addAssemblyItemIn3DFailure = createAction(
  '[Assemblies_new] Add Assembly Item In 3D Failure',
  props<{ error: any }>()
);

export const updateAssemblyItemIn3D = createAction(
  '[Assemblies_new] Update Assembly Item In 3D',
  props<{ id: string; measureType: MeasureType; quantity: number }>()
);
export const updateAssemblyItemIn3DSuccess = createAction('[Assemblies_new] Update Assembly Item In 3D Success');
export const updateAssemblyItem3DFailure = createAction(
  '[Assemblies_new] Update Assembly Item In 3D Failure',
  props<{ error: any }>()
);

export const deleteAssemblyItem = createAction('[Assemblies_new] Delete Assembly Item', props<{ id: string }>());
export const deleteAssemblyItemSuccess = createAction(
  '[Assemblies_new] Delete Assembly Item Success',
  props<{ id: string }>()
);
export const deleteAssemblyItemIn3DSuccess = createAction(
  '[Assemblies_new] Delete Assembly Item In 3D Success',
  props<{ id: string }>()
);
export const deleteAssemblyItemFailure = createAction(
  '[Assemblies_new] Delete Assembly Item Failure',
  props<{ error: any }>()
);

export const loadAssemblyItems = createAction(
  '[Assemblies_new] Load Assembly Items',
  props<{ selectedAssemblyId: string }>()
);
export const loadAssemblyItemsSuccess = createAction('[Assemblies_new] Load Assembly Items Success');
export const loadAssemblyItemsFailure = createAction(
  '[Assemblies_new] Load Assembly Items Failure',
  props<{ error: any }>()
);

export const deleteList = createAction('[Assemblies_new] Delete List', props<{ listId: string }>());
export const deleteListSuccess = createAction('[Assemblies_new] Delete List Success', props<{ listId: string }>());
export const deleteListFailure = createAction('[Assemblies_new] Delete List Failure', props<{ error: any }>());

export const selectList = createAction(
  '[Assemblies_new] Select List',
  props<{ selectedList: ContentList; }>()
);

export const resetError = createAction('[Assemblies_new] Reset error');

export const selectAssembly = createAction('[Assemblies_new] Select Assembly', props<{ assembly: Assembly }>());

export const createAssembly = createAction('[Assemblies_new] Create Assembly');
export const createAssemblySuccess = createAction('[Assemblies_new] Create Assembly Success');
export const createAssemblyFailure = createAction('[Assemblies_new] Create Assembly Failure', props<{ error: any }>());

export const saveAssembly = createAction('[Assemblies_new] Save Assembly', props<{ name: string }>());
export const saveAssemblySuccess = createAction('[Assemblies_new] Save Assembly Success', props<{ assembly: Assembly }>());
export const saveAssemblyFailure = createAction('[Assemblies_new] Save Assembly Failure', props<{ error: any }>());

export const addTopazItem = createAction('[Assemblies_new] Add Topaz Item', props<{ topazItems: TopazItem[] }>());

export const addAssemblyItem = createAction('[Assemblies_new] Add Assembly Item', props<{ assemblyItem: AssemblyItem }>());

export const updateAssemblyItem = createAction(
  '[Assemblies_new] Update Assembly Item',
  props<{ id: string; quantity: number }>()
);

export const updateAssemblyItems = createAction(
  '[Assemblies_new] Update Assembly Items',
  props<{ assemblyItems: AssemblyItem[] }>()
);

export const searchForTopazItems = createAction('[Assemblies_new] Search Topaz Items', props<{ topazIds: string[] }>());
export const searchForTopazItemsSuccess = createAction('[Assemblies_new] Search Topaz Items Success');
export const searchForTopazItemsFailure = createAction(
  '[Assemblies_new] Search Topaz Items Failure',
  props<{ error: any }>()
);

export const moveAssembly = createAction(
  '[Assemblies_new] Move Assembly',
  props<{ assemblyId: string; destinationListId: string }>()
);
export const moveAssemblySuccess = createAction('[Assemblies_new] Move Assembly Success', props<{ assemblyId: string }>());
export const moveAssemblyFailure = createAction('[Assemblies_new] Move Assembly Failure');

export const renameList = createAction(
  '[Assemblies_new] Edit List',
  props<{ selectedList: ContentList; newListDescription: string }>()
);
export const renameListSuccess = createAction(
  '[Assemblies_new] Edit List Success',
  props<{ editedListId: string, newListDescription: string }>()
);
export const renameListFailure = createAction('[Assemblies_new] Edit List Failure', props<{ error: any }>());

export const moveList = createAction(
  '[Assemblies_new] Move List',
  props<{ categories: ListCategories, listId: string; destinationListId: string }>()
);
export const moveListSuccess = createAction(
  '[Assemblies_new] Move List Success',
  props<{ categories: ListCategories, listId: string, newParentId: string }>()
);
export const moveListFailure = createAction('[Assemblies_new] Move List Failure');

export const clearInMemoryDatabase = createAction('[Assemblies_new] Clear In Memory Database');
export const clearInMemoryDatabaseSuccess = createAction('[Assemblies_new] Clear In Memory Database Success');
export const clearInMemoryDatabaseFailure = createAction(
  '[Assemblies_new] Clear In Memory Database Failure',
  props<{ error: any }>()
);

export const addExpandedListKey = createAction(
  '[Assemblies_new] Add Expanded List Key',
  props<{ categories: ListCategories, listKey: string }>()
);

export const removeExpandedListKey = createAction(
  '[Assemblies_new] Remove Expanded List Key',
  props<{ listKey: string }>()
);

export const loadAssemblies = createAction('[Assemblies_new] Load Assemblies', props<{ listId: string }>());
export const loadAssembliesSuccess = createAction(
  '[Assemblies_new] Load Assemblies Success',
  props<{ assemblies: Assembly[] }>()
);
export const loadAssembliesFailure = createAction('[Assemblies_new] Load Assemblies Failure', props<{ error: any }>());

export const deleteAssembly = createAction('[Assemblies_new] Delete Assembly', props<{ assemblyId: string }>());
export const deleteAssemblySuccess = createAction(
  '[Assemblies_new] Delete Assembly Success',
  props<{ assemblyId: string }>()
);
export const deleteAssemblyFailure = createAction('[Assemblies_new] Delete Assembly Failure');
export const setRootListId = createAction('[Assemblies_new] Set Root List Id', props<{ listId: string }>());

export const duplicateAssembly = createAction('[Assemblies_new] Duplicate Assembly', props<{ assemblyId: string }>());
export const duplicateAssemblySuccess = createAction(
  '[Assemblies_new] Duplicate Assembly Success',
  props<{ assembly: Assembly }>()
);
export const duplicateAssemblyFailure = createAction('[Assemblies_new] Duplicate Assembly Failure');

export const saveSplitterConfiguration = createAction(
  '[Assemblies_new] Save Splitter Configuration',
  props<{ config: SplitterConfig }>()
);

export const setIsEditingAssemblyItem = createAction(
  '[Assemblies_new] Set IsEditingAssemblyItem',
  props<{ isEditingAssemblyItem: boolean }>()
);

export const setIsSavingAssembly = createAction(
  '[Assemblies_new] Set IsSavingAssembly',
  props<{ isSavingAssembly: boolean }>()
);
