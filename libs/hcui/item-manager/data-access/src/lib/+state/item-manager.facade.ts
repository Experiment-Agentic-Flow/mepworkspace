import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { ItemManagerPartialState } from './item-manager.reducer';
import { itemManagerQuery } from './item-manager.selectors';
import * as ItemManagerActions from './item-manager.actions';
import { ActiveArea, ItemManagerObject, BreadCrumb, initFolderInfo } from '../models';
import { CustomItemFormModel } from '../models/custom-item-form.model';

@Injectable()
export class ItemManagerFacade {

  childFolders$ = this.store.pipe(select(itemManagerQuery.getFolders));
  parentFolders$ = this.store.pipe(select(itemManagerQuery.getParentFolders));
  currentFolderInfo$ = this.store.pipe(select(itemManagerQuery.getCurrentFolderInfo));
  partList$ = this.store.pipe(select(itemManagerQuery.getPartList));
  activeArea$ = this.store.pipe(select(itemManagerQuery.getActiveArea));
  selectedItemId$ = this.store.pipe(select(itemManagerQuery.getSelectedItemId));
  selectedItem$ = this.store.pipe(select(itemManagerQuery.getSelectedItem));
  selectedId$ = this.store.pipe(select(itemManagerQuery.getId));
  breadCrumbs$ = this.store.pipe(select(itemManagerQuery.getBreadcrumbs));
  header$ = this.store.pipe(select(itemManagerQuery.getHeader));
  takeoffListsLoaded$ = this.store.pipe(select(itemManagerQuery.getTakeoffListsLoaded));
  selectedItemName$ = this.store.pipe(select(itemManagerQuery.getSelectedItemName));
  isSelectedItemList$ = this.store.pipe(select(itemManagerQuery.getSelectedIsItemList));
  createCustomItemModalState$ = this.store.pipe(select(itemManagerQuery.getCreateCustomItemModalState));
  selectCachedCreateCustomItemFormData$ = this.store.pipe(select(itemManagerQuery.getCachedCreateCustomItemData));
  itemListPartsLoaded$ = this.store.pipe(select(itemManagerQuery.getItemListPartsLoaded));
  itemListLoaded$ = this.store.pipe(select(itemManagerQuery.getItemListLoaded));
  clearForm$ = this.store.pipe(select(itemManagerQuery.getClearForm));
  materialsList$ = this.store.pipe(select(itemManagerQuery.getMaterialsList));
  itemTypesList$ = this.store.pipe(select(itemManagerQuery.getItemTypesList));
  manufacturersList$ = this.store.pipe(select(itemManagerQuery.getManufacturersList));
  selectedPartName$ = this.store.pipe(select(itemManagerQuery.getSelectedPartName));

  constructor(private store: Store<ItemManagerPartialState>) {}

  public get takeoffLists$() {
    return this.store.pipe(select(itemManagerQuery.getTakeoffLists));
  }

  loadFolder(parentId, origin, region) {
    this.store.dispatch(ItemManagerActions.loadFolder(parentId, origin, region));
  }

  saveFolder(saveFolder: ItemManagerObject) {
    this.store.dispatch(ItemManagerActions.saveFolder(saveFolder));
  }

  editFolder(editFolder: ItemManagerObject) {
    this.store.dispatch(ItemManagerActions.editFolder(editFolder));
  }

  deleteFolder() {
    this.store.dispatch(ItemManagerActions.deleteFolder());
  }

  loadItemList(listId, origin, region) {
    this.store.dispatch(ItemManagerActions.loadItemList(listId, origin, region));
  }

  loadItemListParts(listId: string) {
    this.store.dispatch(ItemManagerActions.getItemListParts(listId));
  }

  loadTakeoffLists() {
   this.store.dispatch(ItemManagerActions.loadTakeoffLists());
  }

  setSelectedArea(area: ActiveArea) {
    this.store.dispatch(ItemManagerActions.setActiveArea(area));
  }

  setSelectedItem(itemId: string) {
    this.store.dispatch(ItemManagerActions.setSelectedItem(itemId));
  }

  setBreadcrumbs(breadCrumbs: BreadCrumb[]) {
    this.store.dispatch(ItemManagerActions.setBreadCrumbs(breadCrumbs));
  }

  setHeader(header: string) {
    this.store.dispatch(ItemManagerActions.setHeader(header));
  }

  addTakeoffList(takeoffList: string) {
    this.store.dispatch(ItemManagerActions.addTakeoffList(takeoffList));
  }

  openCreateCustomItemModal() {
    this.store.dispatch(ItemManagerActions.openCreateCustomItemModal());
  }

  closeCreateCustomItemModal() {
    this.store.dispatch(ItemManagerActions.closeCreateCustomItemModal());
  }

  updateCreateItemFormState(formState: CustomItemFormModel, itemList: string){
    this.store.dispatch((ItemManagerActions.updateCreateItemFormState({ form: formState, itemList} )));
  }

  createCustomItem(customItem: CustomItemFormModel) {
    this.store.dispatch(ItemManagerActions.createCustomItem(customItem));
  }

  editCustomItem(customItem: CustomItemFormModel) {
    this.store.dispatch(ItemManagerActions.editCustomItem(customItem));
  }

  setClearForm(clearForm: boolean) {
    this.store.dispatch(ItemManagerActions.setClearForm(clearForm));
  }

  loadMaterialsList(){
    this.store.dispatch(ItemManagerActions.loadMaterialsList());
  }

  loadItemTypesList(){
    this.store.dispatch(ItemManagerActions.loadItemTypesList());
  }

  loadManufacturersList(){
    this.store.dispatch(ItemManagerActions.loadManufacturersList());
  }

  deletePart(partId: string) {
    this.store.dispatch(ItemManagerActions.deleteCustomItem(partId));
  }

  resetFolderState() {
    this.store.dispatch(ItemManagerActions.resetFolderState(initFolderInfo));
  }
}
