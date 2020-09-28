import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { takeWhile } from 'rxjs/operators';
import { CreateCustomItemFormModel } from '../models/create-custom-item-form.model';
import { ItemManagerPartialState } from './item-manager.reducer';
import { itemManagerQuery } from './item-manager.selectors';
import * as ItemManagerActions from './item-manager.actions';
import { ItemManagerObject, BreadCrumb } from '../models/item-manager.model';
import { ActiveArea } from '../models/active-area';
import { TakeoffList } from '../models/takeoff-list.model';

@Injectable()
export class ItemManagerFacade {
  childFolders$ = this.store.pipe(select(itemManagerQuery.getFolders));
  parentFolders$ = this.store.pipe(select(itemManagerQuery.getParentFolders));
  currentFolderInfo$ = this.store.pipe(select(itemManagerQuery.getCurrentFolderInfo));
  partList$ = this.store.pipe(select(itemManagerQuery.getPartList));
  selectedItemFilters$ = this.store.pipe(select(itemManagerQuery.getPartFilters));
  selectedItemFilter$ = this.store.pipe(select(itemManagerQuery.getSelectedPartFilter));
  activeArea$ = this.store.pipe(select(itemManagerQuery.getActiveArea));
  selectedItemId$ = this.store.pipe(select(itemManagerQuery.getSelectedItemId));
  selectedId$ = this.store.pipe(select(itemManagerQuery.getId));
  breadCrumbs$ = this.store.pipe(select(itemManagerQuery.getBreadcrumbs));
  header$ = this.store.pipe(select(itemManagerQuery.getHeader));
  takeoffListsLoaded$ = this.store.pipe(select(itemManagerQuery.getTakeoffListsLoaded));
  selectedItemName$ = this.store.pipe(select(itemManagerQuery.getSelectedItemName));
  isSelectedItemList$ = this.store.pipe(select(itemManagerQuery.getSelectedIsItemList));
  createCustomItemModalState$ = this.store.pipe(select(itemManagerQuery.getCreateCustomItemModalState));
  selectCachedCreateCustomItemFormData$ = this.store.pipe(select(itemManagerQuery.getCachedCreateCustomItemData));
  selectedPartListForSelectedItem$ = this.store.pipe(select(itemManagerQuery.getPartListForSelectedItemList));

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

  setSelectedItemFilter(filter: string) {
    this.store.dispatch(ItemManagerActions.setSelectedItemFilter(filter));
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

  //editTakeoffList(takeoffList: TakeoffList){
    //todo
  //}

  addTakeoffList(takeoffList: string) {
    this.store.dispatch(ItemManagerActions.addTakeoffList(takeoffList));
  }

  openCreateCustomItemModal() {
    this.store.dispatch(ItemManagerActions.openCreateCustomItemModal());
  }

  closeCreateCustomItemModal() {
    this.store.dispatch(ItemManagerActions.closeCreateCustomItemModal());
  }

  updateCreateItemFormState(formState: CreateCustomItemFormModel, itemList: string){
    //itemList will be passed here instead of the dummy
    this.store.dispatch((ItemManagerActions.updateCreateItemFormState({ form: formState, itemList} )));
  }
}
