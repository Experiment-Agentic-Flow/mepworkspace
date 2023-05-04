import {
  Assembly,
  AssemblyFolder,
  AssemblyItem,
  MeasureType,
  SplitterConfig,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { createAction, props } from '@ngrx/store';

export const loadFolders = createAction('[Assemblies] Load Folders', props<{ parentFolderId: string }>());
export const loadFoldersSuccess = createAction(
  '[Assemblies] Load Folders Success',
  props<{ folders: AssemblyFolder[] }>()
);
export const loadFoldersFailure = createAction('[Assemblies] Load Folders Failure', props<{ error: any }>());

export const createFolder = createAction(
  '[Assemblies] Create Folder',
  props<{ newFolderName: string; parentFolderId: string }>()
);
export const createFolderSuccess = createAction(
  '[Assemblies] Create Folder Success',
  props<{ newFolder: AssemblyFolder }>()
);
export const createFolderFailure = createAction('[Assemblies] Create Folder Failure', props<{ error: any }>());

export const createFolderStructure = createAction('[Assemblies] Create Folder Structure');
export const createFolderStructureSuccess = createAction(
  '[Assemblies] Create Folder Structure Success',
  props<{ folders: AssemblyFolder[] }>()
);
export const createFolderStructureFailure = createAction(
  '[Assemblies] Create Folder Structure Failure',
  props<{ error: any }>()
);

export const getRootFolders = createAction('[Assemblies] Get Root Folders');
export const getRootFoldersSuccess = createAction(
  '[Assemblies] Get Root Folders Success',
  props<{ folders: AssemblyFolder[] }>()
);
export const getRootFoldersFailure = createAction('[Assemblies] Get Root Folders Failure', props<{ error: any }>());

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

export const deleteFolder = createAction('[Assemblies] Delete Folder', props<{ folderId: string }>());
export const deleteFolderSuccess = createAction('[Assemblies] Delete Folder Success', props<{ folderId: string }>());
export const deleteFolderFailure = createAction('[Assemblies] Delete Folder Failure', props<{ error: any }>());

export const selectFolder = createAction(
  '[Assemblies] Select Folder',
  props<{ selectedFolder: AssemblyFolder; rootFolderId: string }>()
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
  props<{ assemblyId: string; destinationFolderId: string }>()
);
export const moveAssemblySuccess = createAction('[Assemblies] Move Assembly Success', props<{ assemblyId: string }>());
export const moveAssemblyFailure = createAction('[Assemblies] Move Assembly Failure');

export const editFolder = createAction(
  '[Assemblies] Edit Folder',
  props<{ selectedFolder: AssemblyFolder; newFolderName: string }>()
);
export const editFolderSuccess = createAction(
  '[Assemblies] Edit Folder Success',
  props<{ editedFolder: AssemblyFolder }>()
);
export const editFolderFailure = createAction('[Assemblies] Edit Folder Failure', props<{ error: any }>());

export const moveFolder = createAction(
  '[Assemblies] Move Folder',
  props<{ folderId: string; folderName: string; destinationFolderId: string }>()
);
export const moveFolderSuccess = createAction(
  '[Assemblies] Move Folder Success',
  props<{ movedFolder: AssemblyFolder }>()
);
export const moveFolderFailure = createAction('[Assemblies] Move Folder Failure');

export const clearInMemoryDatabase = createAction('[Assemblies] Clear In Memory Database');
export const clearInMemoryDatabaseSuccess = createAction('[Assemblies] Clear In Memory Database Success');
export const clearInMemoryDatabaseFailure = createAction(
  '[Assemblies] Clear In Memory Database Failure',
  props<{ error: any }>()
);

export const addExpandedFolderKey = createAction(
  '[Assemblies] Add Expanded Folder Key',
  props<{ folderKey: string }>()
);

export const removeExpandedFolderKey = createAction(
  '[Assemblies] Remove Expanded Folder Key',
  props<{ folderKey: string }>()
);

export const loadAssemblies = createAction('[Assemblies] Load Assemblies', props<{ folderId: string }>());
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
export const setRootFolderId = createAction('[Assemblies] Set Root Folder Id', props<{ folderId: string }>());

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
export const setIsAssemblyItemsGridUpdated = createAction(
  '[Assemblies] Set IsAssemblyItemsGridUpdated',
  props<{ isAssemblyItemsGridUpdated: boolean }>()
);
export const setIsSaveAssemblyClicked = createAction(
  '[Assemblies] Set IsSaveAssemblyClicked',
  props<{ isSaveAssemblyClicked: boolean }>()
);
