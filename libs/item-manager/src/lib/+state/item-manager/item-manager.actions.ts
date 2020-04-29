import { TakeoffList } from '../../models/takeoff-list.model';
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
  '[ItemManager] Folder Save',
  (payload: ItemManagerObject) => ({payload})
);

export const saveFolderSuccess = createAction (
  '[ItemManager] Folder Save Success',
  (payload: ItemManagerObject) => ({payload})
);

export const saveFolderError = createAction (
  '[ItemManager] Folder Save Error',
  (payload: any) => ({payload})
);

export const editFolder = createAction (
  '[ItemManager] Edit Folder',
  (payload: ItemManagerObject) => ({payload})
);

export const editFolderSuccess = createAction (
  '[ItemManager] Folder Edit Success',
  (payload: ItemManagerObject) => ({payload})
);

export const editFolderError = createAction (
  '[ItemManager] Folder Edit Error',
  (payload: any) => ({payload})
);


export const loadTakeoffLists = createAction (
  '[ItemManager] Load Takeoff Lists'
);

export const loadTakeoffListsSuccess = createAction (
  '[ItemManager] Load Takeoff Lists Success',
  (payload: any) => ({payload})
);

export const loadTakeoffListsFailed = createAction(
    '[Item Manager] Load TakeoffLists Failed',
    (payload: any) => ({payload})
);

export const addTakeoffList = createAction (
    '[Item Manager] Add TakeoffList',
    (payload: string) => ({payload})
);

export const addTakeoffListSuccess = createAction (
    '[Item Manager] Add TakeoffList Success',
    (payload: ItemManagerObject) => ({payload})
);

export const addTakeoffListFailed = createAction (
    '[Item Manager] Add TakeoffList Error',
    (payload: any) => ({payload})
);

export const editTakeoffList = createAction (
    '[Item Manager] Edit TakeoffList',
    (payload: ItemManagerObject) => ({payload})
);

export const editTakeoffListSuccess = createAction (
    '[Item Manager] Edit TakeoffList Success',
    (payload: ItemManagerObject) => ({payload})
);

export const editTakeoffListFailed = createAction (
    '[Item Manager] Edit TakeoffList Error',
    (payload: any) => ({payload})
);

export const setActiveArea = createAction(
    '[Item Manager] Set Active Area',
    (payload: any) => ({payload})
);

export const setSelectedItem = createAction(
    '[Item Manager] Set Selected Item',
    (payload: any) => ({payload})
);

const allItemManagerActions = union({
  loadFolder,
  loadFolderSuccess,
  loadFolderError,
  saveFolder,
  saveFolderSuccess,
  saveFolderError,
  editFolder,
  editFolderSuccess,
  editFolderError,
  loadTakeoffLists,
  loadTakeoffListsSuccess,
  loadTakeoffListsFailed,
  setActiveArea,
  setSelectedItem,
  addTakeoffList,
  addTakeoffListSuccess,
  addTakeoffListFailed,
});

export type ItemManagerActionsUnion = typeof allItemManagerActions;
