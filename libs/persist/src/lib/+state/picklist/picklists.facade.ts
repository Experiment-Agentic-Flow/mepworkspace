import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { PicklistsPartialState } from './picklists.reducer';
import { picklistsQuery } from './picklists.selectors';
import { LoadPicklists, LoadFlatSystems, TakeoffPicklistSelected, LoadPickListParts, TakeoffItemSelected, CreateNewItem, CreateNewBDItem } from './picklists.actions';
import { CustomItem } from '@hcworkspace/persist';
import { CreateCustomItemModel } from '../../ticksheet/models/customitem-model';
import { ResetSelectedMaterial, UnloadPricing, ItemSizeSelected } from '../configurematerial/configurematerial.actions';

@Injectable()
export class PicklistsFacade {
  

  loaded$ = this.store.pipe(select(picklistsQuery.getLoaded));
  allPicklists$ = this.store.pipe(select(picklistsQuery.getAllPicklists));
  selectedPicklists$ = this.store.pipe(select(picklistsQuery.getSelectedPicklists));

  loadedFlatSystems$ = this.store.pipe(select(picklistsQuery.getloadedFlatSystems));
  allFlatSystems$ = this.store.pipe( select (picklistsQuery.getAllFlatSystems));
  takeoffPicklistId$ = this.store.pipe( select (picklistsQuery.getTakeoffPicklistId));

  loadedPicklistParts$ = this.store.pipe(select(picklistsQuery.getloadedPicklistParts));
  allPicklistParts$ = this.store.pipe( select(picklistsQuery.getAllPicklistParts));

  allItemSizes$ = this.store.pipe(select(picklistsQuery.getAllItemSizes))  ;
  takeoffItemPricing$ = this.store.pipe(select(picklistsQuery.getTakeoffItemPricing));
  
  constructor(private store: Store<PicklistsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadPicklists());
  }

  loadFlatSystems() {
    this.store.dispatch(new LoadFlatSystems());
  }

  loadPickListParts() {
    this.store.dispatch( new LoadPickListParts());
  }

  selectTakeoffPicklist(picklistId : string) {
    this.store.dispatch(new TakeoffPicklistSelected(picklistId));
  }

  selectTakeoffItem(id: string) {
    this.store.dispatch(new TakeoffItemSelected(id));
  }

  createNewItem(item: CreateCustomItemModel) {
    this.store.dispatch(new CreateNewItem(item));
  }
  
  createNewBDItem(fittingEntryId: string){
    this.store.dispatch(new CreateNewBDItem(fittingEntryId));
  }

  resetSelectedMaterial() {
    this.store.dispatch(new ResetSelectedMaterial());
  }

  unloadPricing() {
    this.store.dispatch(new UnloadPricing());
  }
    
  selectItemSize(size: string, key: number) {
    this.store.dispatch(new ItemSizeSelected(size, key));
  }


}
