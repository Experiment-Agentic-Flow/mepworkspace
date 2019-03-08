import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { PicklistsPartialState, SystemSetupViewModel } from './picklists.reducer';
import { LoadPicklists, CreateSystem, DeleteSystem, LoadFlatSystems, TakeoffPicklistSelected, LoadPickListParts, TakeoffItemSelected, CreateNewItem, CreateNewBDItem, ResetSelectedPicklist, UnloadPricing, ItemSizeSelected, ItemCustomSize, LoadPicklistsForTenant, CreateNewJobItem } from './picklists.actions';
import { picklistsQuery } from './picklists.selectors';
import {  } from './picklists.actions';
import { CreateCustomItemModel } from '../../ticksheet/models/customitem-model';
import { CreateJobItemModel } from '@hcworkspace/persist';
import { CustomSizeData } from '../../item/models/picklist.model';

@Injectable()
export class PicklistsFacade {
 
  loaded$ = this.store.pipe(select(picklistsQuery.getLoaded));
  allPicklists$ = this.store.pipe(select(picklistsQuery.getAllPicklists));
  selectedPicklists$ = this.store.pipe(select(picklistsQuery.getSelectedPicklists));

  loadedPicklistsForTenant$ = this.store.pipe(select(picklistsQuery.getLoadedPicklistsForTenant));
  allPicklistsForTenant$ = this.store.pipe(select(picklistsQuery.getAllPicklistsForTenant));

  loadedFlatSystems$ = this.store.pipe(select(picklistsQuery.getloadedFlatSystems));
  allFlatSystems$ = this.store.pipe( select (picklistsQuery.getAllFlatSystems));
  takeoffPicklistId$ = this.store.pipe( select (picklistsQuery.getTakeoffPicklistId));

  loadedPicklistParts$ = this.store.pipe(select(picklistsQuery.getloadedPicklistParts));
  allPicklistParts$ = this.store.pipe( select(picklistsQuery.getAllPicklistParts));

  allItemSizes$ = this.store.pipe(select(picklistsQuery.getAllItemSizes))  ;
  takeoffItemPricing$ = this.store.pipe(select(picklistsQuery.getTakeoffItemPricing));

  jobItemPicklists$ = this.store.pipe( select (picklistsQuery.getJobItemPicklists));

  constructor(private store: Store<PicklistsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadPicklists());
  }

  createSystem(systems: SystemSetupViewModel[]) {
    this.store.dispatch(new CreateSystem(systems));
  }

  deleteSystem(systems: SystemSetupViewModel[]): any {
    this.store.dispatch(new DeleteSystem(systems));
  }

  loadFlatSystems() {
    this.store.dispatch(new LoadFlatSystems());
  }

  loadPickListParts() {
    this.store.dispatch( new LoadPickListParts());
  }

  loadPicklistsForTenant(){
    this.store.dispatch( new LoadPicklistsForTenant());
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

  createNewJobItem(item: CreateJobItemModel) {
    this.store.dispatch(new CreateNewJobItem(item));
  }
  
  createNewBDItem(fittingEntryId: string){
    this.store.dispatch(new CreateNewBDItem(fittingEntryId));
  }

  resetSelectedPicklist() {
    this.store.dispatch(new ResetSelectedPicklist());
  }

  unloadPricing() {
    this.store.dispatch(new UnloadPricing());
  }
    
  selectItemSize(size: string, key: number) {
    this.store.dispatch(new ItemSizeSelected(size, key));
  }

  AddCustomSize(size: CustomSizeData) {
    this.store.dispatch(new ItemCustomSize(size));
  }



}
