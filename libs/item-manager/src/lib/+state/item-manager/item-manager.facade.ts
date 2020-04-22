import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import {TakeoffList} from '../../models/takeoff-list.model';
import { ItemManagerPartialState } from './item-manager.reducer';
import { itemManagerQuery } from './item-manager.selectors';
import * as ItemManagerActions from './item-manager.actions';
import { ItemManagerObject } from '../../models/item-manager.model';
import { ActiveArea } from '../../models/active-area';

@Injectable()
export class ItemManagerFacade {

  childFolders$ = this.store.pipe(select(itemManagerQuery.getFolders));
  parentFolders$ = this.store.pipe(select(itemManagerQuery.getParentFolders));
  currentFolderInfo$ = this.store.pipe(select(itemManagerQuery.getCurrentFolderInfo));
  takeoffLists$ = this.store.pipe(select(itemManagerQuery.getTakeoffLists));
  activeArea$ = this.store.pipe(select(itemManagerQuery.getActiveArea));
  selectedItemId$ = this.store.pipe(select(itemManagerQuery.getSelectedItemId));

  constructor(private store: Store<ItemManagerPartialState>) {}

  loadFolder(parentId, origin, region) {
    this.store.dispatch(ItemManagerActions.loadFolder(parentId, origin, region));
  }

  saveFolder(saveFolder: ItemManagerObject) {
    this.store.dispatch(ItemManagerActions.saveFolder(saveFolder));
  }

  editFolder(editFolder: ItemManagerObject) {
    this.store.dispatch(ItemManagerActions.editFolder(editFolder));
  }

  loadItemList(listId, origin, region) {
    this.store.dispatch(ItemManagerActions.loadItemList(listId, origin, region));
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

  editTakeoffList(takeoffList: TakeoffList){
    //todo
  }

}
