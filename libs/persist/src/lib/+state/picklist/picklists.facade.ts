import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { PicklistsPartialState, SystemSetupViewModel } from './picklists.reducer';
import {
  LoadPicklists, CreateSystem, DeleteSystem, LoadFlatSystems, TakeoffPicklistSelected, LoadPickListParts, TakeoffItemSelected,
  CreateNewBDItem, ResetSelectedPicklist, UnloadPricing, ItemSizeSelected, ItemCustomSize, LoadPicklistsForTenant, CreateNewJobItem, InitializeSize, StartSpinnerForGettingPricing, SelectedItemPriceLoaded, SetItemSizeList
} from './picklists.actions';
import { picklistsQuery } from './picklists.selectors';
import { CreateJobItemModel } from '../../ticksheet/models/newitem-model'
import { CustomSizeData } from '../../item/models/picklist.model';
import { PricingViewModel } from '../../item/models/pricingview-model';

@Injectable()
export class PicklistsFacade {

  loaded$ = this.store.pipe(select(picklistsQuery.getLoaded));
  creating$ = this.store.pipe(select(picklistsQuery.getPicklistCreating));
  allPicklists$ = this.store.pipe(select(picklistsQuery.getAllPicklists));
  selectedPicklists$ = this.store.pipe(select(picklistsQuery.getSelectedPicklists));
  selectedTakeoffItem$ = this.store.pipe(select(picklistsQuery.getSelectedTakeoffItem));

  loadedPicklistsForTenant$ = this.store.pipe(select(picklistsQuery.getLoadedPicklistsForTenant));
  allPicklistsForTenant$ = this.store.pipe(select(picklistsQuery.getAllPicklistsForTenant));

  loadedFlatSystems$ = this.store.pipe(select(picklistsQuery.getloadedFlatSystems));
  allFlatSystems$ = this.store.pipe(select(picklistsQuery.getAllFlatSystems));
  takeoffPicklistId$ = this.store.pipe(select(picklistsQuery.getTakeoffPicklistId));
  takeoffPicklist$ = this.store.pipe(select(picklistsQuery.getTakeoffPicklist));

  loadedPicklistParts$ = this.store.pipe(select(picklistsQuery.getloadedPicklistParts));
  allPicklistParts$ = this.store.pipe(select(picklistsQuery.getAllPicklistParts));

  allItemSizes$ = this.store.pipe(select(picklistsQuery.getAllItemSizes));
  selectedItemSize$ = this.store.pipe(select(picklistsQuery.getSelectedItemSize));
  autoAssignedSize$ = this.store.pipe(select(picklistsQuery.getAutoAssignedSize));
  takeoffItemPricing$ = this.store.pipe(select(picklistsQuery.getTakeoffItemPricing));

  jobItemPicklists$ = this.store.pipe(select(picklistsQuery.getJobItemPicklists));
  nonJobItemPicklists$ = this.store.pipe(select(picklistsQuery.getNonJobItemPicklists));
  allJobItemPicklists$ = this.store.pipe(select(picklistsQuery.getAllJobItemPicklists));

  customItem$ = this.store.pipe(select(picklistsQuery.getCustomItemAvailable));
  isCreatingJobItem$ = this.store.pipe(select(picklistsQuery.getIsCreatingJobItem));
  isGettingPricing$ = this.store.pipe(select(picklistsQuery.getIsGettingPricing));

  constructor(private store: Store<PicklistsPartialState>) { }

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
    this.store.dispatch(new LoadPickListParts());
  }

  loadPicklistsForTenant() {
    this.store.dispatch(new LoadPicklistsForTenant());
  }

  selectTakeoffPicklist(picklistId: string) {
    this.store.dispatch(new TakeoffPicklistSelected(picklistId));
  }

  selectTakeoffItem(id: string) {
    this.store.dispatch(new TakeoffItemSelected(id));
  }
  createNewJobItem(item: CreateJobItemModel) {
    this.store.dispatch(new CreateNewJobItem(item));
  }

  createNewBDItem(fittingEntryId: string) {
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

  intializeSize(size: string){
    this.store.dispatch(new InitializeSize(size))
  }

  addCustomSize(size: CustomSizeData) {
    this.store.dispatch(new ItemCustomSize(size));
  }

  selectedItemSizeLoaded(item: PricingViewModel) {
    this.store.dispatch(new SelectedItemPriceLoaded(item, item.itemSize));
  }

  setItemSizeList(id: string) {
    this.store.dispatch(new SetItemSizeList(id) ) ;
  }

  startSpinnerForGettingPricing() {
    this.store.dispatch(new StartSpinnerForGettingPricing());
  }
}
