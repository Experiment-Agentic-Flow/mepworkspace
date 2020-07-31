import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { PicklistsPartialState, SystemSetupViewModel } from './picklists.reducer';
import {
  LoadPicklists, CreateSystem, DeleteSystem, LoadFlatSystems, TakeoffPicklistSelected, LoadPickListParts, TakeoffItemSelected,
  CreateNewBDItem, ResetSelectedPicklist, UnloadPricing, ItemSizeSelected, ItemCustomSize, LoadPicklistsForTenant, CreateNewJobItem, ResetSelectedSize as ResetSelectedSize, StartGettingPricing, SelectedItemPriceLoaded, SetItemSizeList
} from './picklists.actions';
import { picklistsQuery } from './picklists.selectors';
import { CustomSizeData, PricingViewModel, CreateJobItemModel, CreateCustomBDItemModel } from '@hcworkspace/data-models/estimate-models';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class PicklistsFacade {

  private isModifyingSystem: BehaviorSubject<boolean> = new BehaviorSubject(false); // Used to indicate if a system is being modified
  isModifyingSystem$ = this.isModifyingSystem.asObservable();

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

  resetSelectedSize(){
    this.store.dispatch(new ResetSelectedSize())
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

  startGettingPricing() {
    this.store.dispatch(new StartGettingPricing());
  }

  setIsModifyingSystem(isModifyingSystem: boolean) {
    this.isModifyingSystem.next(isModifyingSystem);
  }
}
