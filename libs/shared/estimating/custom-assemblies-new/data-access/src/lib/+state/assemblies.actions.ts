import {
  Assembly,
  UiContentList,
  AssemblyItem,
  MeasureType,
  SplitterConfig,
  TopazItem,
  ListCategories,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { createAction, props } from '@ngrx/store';

export const setSelectedCategories = createAction(
  '[Assemblies] Select Categories',
  props<{ categories: ListCategories, industry: string }>()
);

export const loadLists = createAction(
  '[Assemblies] Load Lists',
  props<{ categories: ListCategories, parentListId: string }>()
);

export const loadListsSuccess = createAction(
  '[Assemblies] Load Lists Success',
  props<{ lists: UiContentList[] }>()
);
export const loadListsFailure = createAction('[Assemblies] Load Lists Failure', props<{ error: any }>());

export const createList = createAction(
  '[Assemblies] Create List',
  props<{ categories: ListCategories, contentList : UiContentList }>()
);
export const createListSuccess = createAction(
  '[Assemblies] Create List Success',
  props<{ categories: ListCategories, newList: UiContentList }>()
);
export const createListFailure = createAction('[Assemblies] Create List Failure', props<{ error: any }>());

export const getRootLists = createAction(
  '[Assemblies] Get Root Lists', 
  props<{ categories: ListCategories }>()
);
export const getRootListsSuccess = createAction(
  '[Assemblies] Get Root Lists Success',
  props<{ lists: UiContentList[] }>()
);
export const getRootListsEmpty = createAction('[Assemblies] Get Root Lists Empty');
export const getRootListsFailure = createAction('[Assemblies] Get Root Lists Failure', props<{ error: any }>());

export const addAssemblyItemIn3D = createAction('[Assemblies] Add Assembly Item In 3D', props<{ item: TopazItem }>());
export const addAssemblyItemIn3DSuccess = createAction('[Assemblies] Add Assembly Item In 3D Success');
export const addAssemblyItemIn3DFailure = createAction(
  '[Assemblies] Add Assembly Item In 3D Failure',
  props<{ error: any }>()
);

export const updateAssemblyItemIn3D = createAction(
  '[Assemblies] Update Assembly Item In 3D',
  props<{ id: string; measureType: MeasureType; quantity: number }>()
);
export const updateAssemblyItemIn3DSuccess = createAction('[Assemblies] Update Assembly Item In 3D Success');
export const updateAssemblyItem3DFailure = createAction(
  '[Assemblies] Update Assembly Item In 3D Failure',
  props<{ error: any }>()
);

export const deleteAssemblyItem = createAction('[Assemblies] Delete Assembly Item', props<{ id: string }>());
export const deleteAssemblyItemSuccess = createAction(
  '[Assemblies] Delete Assembly Item Success',
  props<{ id: string }>()
);
export const deleteAssemblyItemIn3DSuccess = createAction(
  '[Assemblies] Delete Assembly Item In 3D Success',
  props<{ id: string }>()
);
export const deleteAssemblyItemFailure = createAction(
  '[Assemblies] Delete Assembly Item Failure',
  props<{ error: any }>()
);

export const loadAssemblyItems = createAction(
  '[Assemblies] Load Assembly Items',
  props<{ selectedAssemblyId: string }>()
);
export const loadAssemblyItemsSuccess = createAction('[Assemblies] Load Assembly Items Success');
export const loadAssemblyItemsFailure = createAction(
  '[Assemblies] Load Assembly Items Failure',
  props<{ error: any }>()
);

export const deleteList = createAction('[Assemblies] Delete List', props<{ listId: string }>());
export const deleteListSuccess = createAction('[Assemblies] Delete List Success', props<{ listId: string }>());
export const deleteListFailure = createAction('[Assemblies] Delete List Failure', props<{ error: any }>());

export const selectList = createAction(
  '[Assemblies] Select List',
  props<{ selectedList: UiContentList; }>()
);

export const resetError = createAction('[Assemblies] Reset error');

export const selectAssembly = createAction('[Assemblies] Select Assembly', props<{ assembly: Assembly }>());

export const createAssembly = createAction('[Assemblies] Create Assembly');
export const createAssemblySuccess = createAction('[Assemblies] Create Assembly Success');
export const createAssemblyFailure = createAction('[Assemblies] Create Assembly Failure', props<{ error: any }>());

export const saveAssembly = createAction('[Assemblies] Save Assembly', props<{ name: string }>());
export const saveAssemblySuccess = createAction('[Assemblies] Save Assembly Success', props<{ assembly: Assembly }>());
export const saveAssemblyFailure = createAction('[Assemblies] Save Assembly Failure', props<{ error: any }>());

export const addTopazItem = createAction('[Assemblies] Add Topaz Item', props<{ topazItems: TopazItem[] }>());

export const addAssemblyItem = createAction('[Assemblies] Add Assembly Item', props<{ assemblyItem: AssemblyItem }>());

export const updateAssemblyItem = createAction(
  '[Assemblies] Update Assembly Item',
  props<{ id: string; quantity: number }>()
);

export const updateAssemblyItems = createAction(
  '[Assemblies] Update Assembly Items',
  props<{ assemblyItems: AssemblyItem[] }>()
);

export const searchForTopazItems = createAction('[Assemblies] Search Topaz Items', props<{ topazIds: string[] }>());
export const searchForTopazItemsSuccess = createAction('[Assemblies] Search Topaz Items Success');
export const searchForTopazItemsFailure = createAction(
  '[Assemblies] Search Topaz Items Failure',
  props<{ error: any }>()
);

export const moveAssembly = createAction(
  '[Assemblies] Move Assembly',
  props<{ assemblyId: string; destinationListId: string }>()
);
export const moveAssemblySuccess = createAction('[Assemblies] Move Assembly Success', props<{ assemblyId: string }>());
export const moveAssemblyFailure = createAction('[Assemblies] Move Assembly Failure');

export const renameList = createAction(
  '[Assemblies] Edit List',
  props<{ selectedList: UiContentList; newListDescription: string }>()
);
export const renameListSuccess = createAction(
  '[Assemblies] Edit List Success',
  props<{ editedListId: string, newListDescription: string }>()
);
export const renameListFailure = createAction('[Assemblies] Edit List Failure', props<{ error: any }>());

export const moveList = createAction(
  '[Assemblies] Move List',
  props<{ categories: ListCategories, listId: string; destinationListId: string }>()
);
export const moveListSuccess = createAction(
  '[Assemblies] Move List Success',
  props<{ categories: ListCategories, listId: string, newParentId: string }>()
);
export const moveListFailure = createAction('[Assemblies] Move List Failure');

export const clearInMemoryDatabase = createAction('[Assemblies] Clear In Memory Database');
export const clearInMemoryDatabaseSuccess = createAction('[Assemblies] Clear In Memory Database Success');
export const clearInMemoryDatabaseFailure = createAction(
  '[Assemblies] Clear In Memory Database Failure',
  props<{ error: any }>()
);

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
export const setRootListId = createAction('[Assemblies] Set Root List Id', props<{ listId: string }>());

export const duplicateAssembly = createAction('[Assemblies] Duplicate Assembly', props<{ assemblyId: string }>());
export const duplicateAssemblySuccess = createAction(
  '[Assemblies] Duplicate Assembly Success',
  props<{ assembly: Assembly }>()
);
export const duplicateAssemblyFailure = createAction('[Assemblies] Duplicate Assembly Failure');

export const saveSplitterConfiguration = createAction(
  '[Assemblies] Save Splitter Configuration',
  props<{ config: SplitterConfig }>()
);

export const setIsEditingAssemblyItem = createAction(
  '[Assemblies] Set IsEditingAssemblyItem',
  props<{ isEditingAssemblyItem: boolean }>()
);

export const setIsSavingAssembly = createAction(
  '[Assemblies] Set IsSavingAssembly',
  props<{ isSavingAssembly: boolean }>()
);
