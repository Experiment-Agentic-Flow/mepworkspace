import { CustomItemFormModel } from '../models/custom-item-form.model';
import { ItemManagerObject, Origin, Discriminator, PartViewModel } from '../models/item-manager.model';
import { createAction, union } from '@ngrx/store';
import { ActiveArea } from '../models/active-area';
import { FavoriteItemViewModel, FavoriteViewModel } from '../models/favorite.model';

export const loadFolder = createAction(
  '[Item Manager] Folders Load',
  (folderId: string, origin: Origin, discriminator: Discriminator) => ({folderId, origin, discriminator}),
);

export const loadFolderSuccess = createAction(
  '[Item Manager] Folders Load Success',
  (payload: ItemManagerObject) => ({payload})
);

export const loadFolderError = createAction(
  '[Item Manager] Folders Load Error',
  (payload: any) => ({payload})
);

export const saveFolder = createAction (
  '[Item Manager] Folder Save',
  (payload: ItemManagerObject) => ({payload})
);

export const saveFolderSuccess = createAction (
  '[Item Manager] Folder Save Success',
  (payload: ItemManagerObject) => ({payload})
);

export const saveFolderError = createAction (
  '[Item Manager] Folder Save Error',
  (payload: any) => ({payload})
);

export const editFolder = createAction (
  '[Item Manager] Edit Folder',
  (payload: ItemManagerObject) => ({payload})
);

export const editFolderSuccess = createAction (
  '[Item Manager] Folder Edit Success',
  (payload: ItemManagerObject) => ({payload})
);

export const editFolderError = createAction (
  '[Item Manager] Folder Edit Error',
  (payload: any) => ({payload})
);

export const deleteFolder = createAction (
    '[Item Manager] Delete Folder'
);

export const deleteFolderSuccess = createAction (
    '[Item Manager] Folder Delete Success',
    (payload: string) => ({payload})
);

export const deleteFolderError = createAction (
    '[Item Manager] Folder Delete Error',
    (payload: any) => ({payload})
);

export const loadItemList = createAction(
  '[Item Manager] Item List Load',
  (listId: string, origin: Origin, discriminator: Discriminator) => ({listId, origin, discriminator}),
);

export const loadItemListSuccess = createAction(
  '[Item Manager] Item List Load Success',
  (payload: ItemManagerObject) => ({payload})
);

export const loadItemListError = createAction(
  '[Item Manager] Item List Load Error',
  (payload: any) => ({payload})
);

export const loadTakeoffLists = createAction (
  '[Item Manager] Load Takeoff Lists'
);

export const loadTakeoffListsSuccess = createAction (
  '[Item Manager] Load Takeoff Lists Success',
  (payload: any) => ({payload})
);

export const loadTakeoffListsFailed = createAction(
    '[Item Manager] Load TakeoffLists Failed',
    (payload: any) => ({payload})
);

export const addTakeoffList = createAction (
    '[Item Manager] Add TakeoffList',
    (payload: FavoriteViewModel) => ({payload})
);

export const addTakeoffListSuccess = createAction (
    '[Item Manager] Add TakeoffList Success',
    (payload: FavoriteViewModel) => ({payload})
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
    (payload: ActiveArea) => ({payload})
);

export const setSelectedItem = createAction(
    '[Item Manager] Set Selected Item',
    (payload: any) => ({payload})
);

export const setBreadCrumbs = createAction(
  '[Item Manager] Set Breadcrumbs',
  (payload: any) => ({payload})
);

export const setToolbarItems = createAction(
  '[Item Manager] Set Toolbar Items',
  (payload: any) => ({payload})
);

export const setHeader = createAction(
  '[Item Manager] Set Header',
  (payload: any) => ({payload})
);

export const openCreateCustomItemModal = createAction(
    '[Item Manager] Open Create Custom Item Modal'
);

export const closeCreateCustomItemModal = createAction(
    '[Item Manager] Close Create Custom Item Modal'
);

export const updateCreateItemFormState = createAction(
  '[Item Manager] Create Custom Item - Form Update',
  (payload: {form: CustomItemFormModel, itemList: string} ) => ({payload})
);

export const createCustomItem = createAction(
  '[Item Manager] Create Custom Item',
  (payload: CustomItemFormModel) => ({payload})
);

export const createCustomItemSuccess = createAction(
  '[Item Manager] Create Custom Item - Success',
  (payload: PartViewModel) => ({payload})
);

export const createCustomItemError = createAction(
  '[Item Manager] Create Custom Item - Error',
  (payload: any) => ({payload})
);

export const loadMaterialsList = createAction (
  '[Item Manager] Load Materials Lists'
);

export const loadMaterialsListSuccess = createAction (
  '[Item Manager] Load Materials Lists Success',
  (payload: any) => ({payload})
);

export const loadMaterialsListFailed = createAction(
    '[Item Manager] Load Materials Failed',
    (payload: any) => ({payload})
);

export const loadItemTypesList = createAction (
  '[Item Manager] Load Item Types'
);

export const loadItemTypesListSuccess = createAction (
  '[Item Manager] Load Item Types Success',
  (payload: any) => ({payload})
);

export const loadItemTypesListFailed = createAction(
    '[Item Manager] Load Item Types Failed',
    (payload: any) => ({payload})
);

export const loadManufacturersList = createAction (
  '[Item Manager] Load Manufacturers'
);

export const loadManufacturersListSuccess = createAction (
  '[Item Manager] Load Manufacturers Success',
  (payload: any) => ({payload})
);

export const loadManufacturersListFailed = createAction(
  '[Item Manager] Load Manufacturers Failed',
  (payload: any) => ({payload})
);

export const deleteCustomItem = createAction(
    '[Item Manager] Delete Custom Item',
    (payload: string) => ({payload})
);

export const deleteCustomItemSuccess = createAction(
    '[Item Manager] Delete Custom Item - Success',
    (payload: string) => ({payload})
);

export const deleteCustomItemError = createAction(
    '[Item Manager] Delete Custom Item - Error',
    (payload: any) => ({payload})
);

export const getItemListParts = createAction(
    '[Item Manager] Get Item List Parts',
    (payload: string) => ({payload})
);

export const getItemListPartsSuccess = createAction(
    '[Item Manager] Get Item List Parts Success',
    (payload: PartViewModel[]) => ({payload})
);

export const getItemListPartsError = createAction(
    '[Item Manager] Get Item List Parts Error',
    (payload: string) => ({payload})
);

export const resetFolderState = createAction(
  '[Item Manager] Reset Folder State',
  (payload: any) => ({payload})
);

export const editCustomItem = createAction(
  '[Item Manager] Edit Custom Item',
  (payload: CustomItemFormModel) => ({payload})
);

export const editCustomItemSuccess = createAction(
  '[Item Manager] Edit Custom Item - Success',
  (payload: PartViewModel) => ({payload})
);

export const editCustomItemError = createAction(
  '[Item Manager] Edit Custom Item - Error',
  (payload: any) => ({payload})
);

export const addFavouriteListItem = createAction(
  '[Item Manager] Add Favourite List Item',
  (payload: {
    favouriteId: string,
    favouriteListItem: FavoriteItemViewModel}) => ({payload})
);

export const addFavouriteListItemSuccess = createAction (
  '[Item Manager] Add Favourite List Item Success',
  (payload: FavoriteItemViewModel) => ({payload})
);

export const addFavouriteListItemFailed = createAction (
  '[Item Manager] Add Favourite List Item Error',
  (payload: any) => ({payload})
);

export const  loadFavourite = createAction(
  '[Item Manager] Load Favourite Items List',
  (favouriteId: string) => ({favouriteId}),
);

export const  loadFavouriteSuccess = createAction(
  '[Item Manager] Load Favourite Items List Success',
  (payload: FavoriteViewModel) => ({payload}),
);

export const  loadFavouriteFailed = createAction(
  '[Item Manager] Load Favourite Items List Failed',
  (payload: any) => ({payload}),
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
  deleteFolder,
  deleteFolderSuccess,
  deleteFolderError,
  loadItemList,
  loadItemListSuccess,
  loadItemListError,
  loadTakeoffLists,
  loadTakeoffListsSuccess,
  loadTakeoffListsFailed,
  setActiveArea,
  setSelectedItem,
  setBreadCrumbs,
  setToolbarItems,
  setHeader,
  addTakeoffList,
  addTakeoffListSuccess,
  addTakeoffListFailed,
  openCreateCustomItemModal,
  closeCreateCustomItemModal,
  updateCreateItemFormState,
  createCustomItem,
  createCustomItemSuccess,
  createCustomItemError,
  loadMaterialsList,
  loadMaterialsListSuccess,
  loadMaterialsListFailed,
  loadItemTypesList,
  loadItemTypesListSuccess,
  loadItemTypesListFailed,
  loadManufacturersList,
  loadManufacturersListSuccess,
  loadManufacturersListFailed,
  getItemListParts,
  getItemListPartsSuccess,
  getItemListPartsError,
  deleteCustomItem,
  deleteCustomItemSuccess,
  deleteCustomItemError,
  resetFolderState,
  editCustomItem,
  editCustomItemSuccess,
  editCustomItemError,
  addFavouriteListItem,
  addFavouriteListItemSuccess,
  addFavouriteListItemFailed,
  loadFavourite,
  loadFavouriteSuccess,
  loadFavouriteFailed
});

export type ItemManagerActionsUnion = typeof allItemManagerActions;
