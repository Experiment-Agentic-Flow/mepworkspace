import { ItemManagerObject, Origin, Discriminator } from './../../models/item-manager.model';
import { createAction, union } from '@ngrx/store';

export const loadFolder = createAction(
  '[ItemManager] Folders Load',
  (folderId: string, origin: Origin, disriminator: Discriminator) => ({folderId, origin, disriminator}),
);

export const loadFolderSuccess = createAction(
  '[ItemManager] Folders Load Success',
  (payload: ItemManagerObject) => ({payload})
);

export const loadFolderError = createAction(
  '[ItemManager] Folders Load Error',
  (payload: any) => ({payload})
);

export const saveFolder = createAction (
  '[ItemManager] Save Folder',
  (payload: ItemManagerObject) => ({payload})
)

export const saveFolderSuccess = createAction (
  '[ItemManager] Folder Save Success',
  (payload: ItemManagerObject) => ({payload})
)

export const saveFolderError = createAction (
  '[ItemManager] Folder Save Error',
  (payload: any) => ({payload})
)

export const editFolder = createAction (
  '[ItemManager] Edit Folder',
  (payload: ItemManagerObject) => ({payload})
)

export const editFolderSuccess = createAction (
  '[ItemManager] Folder Edit Success',
  (payload: ItemManagerObject) => ({payload})
)

export const editFolderError = createAction (
  '[ItemManager] Folder Edit Error',
  (payload: any) => ({payload})
)

const allItemManagerActions = union({
  loadFolder,
  loadFolderSuccess,
  loadFolderError,  
  saveFolder,
  saveFolderSuccess,
  saveFolderError,
  editFolder,
  editFolderSuccess,
  editFolderError
})

export type ItemManagerActionsUnion = typeof allItemManagerActions;