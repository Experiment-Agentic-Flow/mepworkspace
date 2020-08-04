import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { PicklistsPartialState } from './picklists.reducer';
import {
  LoadPicklists,
  CreateSystem,
  DeleteSystem,
  LoadFlatSystems,
  TakeoffPicklistSelected,
  LoadPickListParts,
  TakeoffItemSelected,
  CreateNewBDItem,
  ResetSelectedPicklist,
  UnloadPricing,
  ItemSizeSelected,
  ItemCustomSize,
  LoadPicklistsForTenant,
  CreateNewJobItem,
  ResetSelectedSize,
  StartGettingPricing,
  SelectedItemPriceLoaded,
  SetItemSizeList,
  CreateNewTopazItem
} from './picklists.actions';
import { picklistsQuery } from './picklists.selectors';
import { BehaviorSubject } from 'rxjs';
import { SystemSetupViewModel } from '../models/system-setup-view.model';
import { CreateJobItemModel } from '../models/create-job-item.model';
import { CustomSizeData } from '../models/custom-size-data.model';
import { PricingViewModel } from '../models/pricing-view.model';
import { CreateCustomTopazItemModel } from '../models/customer-topaz-item.model';

@Injectable()
export class PicklistsFacade {
  private isModifyingSystem: BehaviorSubject<boolean> = new BehaviorSubject(false); // Used to indicate if a system is being modified
  isModifyingSystem$ = this.isModifyingSystem.asObservable();

  loaded$ = this.store.select(picklistsQuery.getLoaded);
  creating$ = this.store.select(picklistsQuery.getPicklistCreating);
  allPicklists$ = this.store.select(picklistsQuery.getAllPicklists);
  selectedPicklists$ = this.store.select(picklistsQuery.getSelectedPicklists);
  selectedTakeoffItem$ = this.store.select(picklistsQuery.getSelectedTakeoffItem);

  loadedPicklistsForTenant$ = this.store.select(picklistsQuery.getLoadedPicklistsForTenant);
  allPicklistsForTenant$ = this.store.select(picklistsQuery.getAllPicklistsForTenant);

  loadedFlatSystems$ = this.store.select(picklistsQuery.getloadedFlatSystems);
  allFlatSystems$ = this.store.select(picklistsQuery.getAllFlatSystems);
  takeoffPicklistId$ = this.store.select(picklistsQuery.getTakeoffPicklistId);
  takeoffPicklist$ = this.store.select(picklistsQuery.getTakeoffPicklist);

  loadedPicklistParts$ = this.store.select(picklistsQuery.getloadedPicklistParts);
  allPicklistParts$ = this.store.select(picklistsQuery.getAllPicklistParts);

  allItemSizes$ = this.store.select(picklistsQuery.getAllItemSizes);
  selectedItemSize$ = this.store.select(picklistsQuery.getSelectedItemSize);
  autoAssignedSize$ = this.store.select(picklistsQuery.getAutoAssignedSize);
  takeoffItemPricing$ = this.store.select(picklistsQuery.getTakeoffItemPricing);

  jobItemPicklists$ = this.store.select(picklistsQuery.getJobItemPicklists);
  nonJobItemPicklists$ = this.store.select(picklistsQuery.getNonJobItemPicklists);
  allJobItemPicklists$ = this.store.select(picklistsQuery.getAllJobItemPicklists);

  customItem$ = this.store.select(picklistsQuery.getCustomItemAvailable);
  isCreatingJobItem$ = this.store.select(picklistsQuery.getIsCreatingJobItem);
  isGettingPricing$ = this.store.select(picklistsQuery.getIsGettingPricing);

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

  createNewTopazItem(topazItemData: CreateCustomTopazItemModel) {
    this.store.dispatch(new CreateNewTopazItem(topazItemData));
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

  resetSelectedSize() {
    this.store.dispatch(new ResetSelectedSize());
  }

  addCustomSize(size: CustomSizeData) {
    this.store.dispatch(new ItemCustomSize(size));
  }

  selectedItemSizeLoaded(item: PricingViewModel) {
    this.store.dispatch(new SelectedItemPriceLoaded(item, item.itemSize));
  }

  setItemSizeList(id: string) {
    this.store.dispatch(new SetItemSizeList(id));
  }

  startGettingPricing() {
    this.store.dispatch(new StartGettingPricing());
  }

  setIsModifyingSystem(isModifyingSystem: boolean) {
    this.isModifyingSystem.next(isModifyingSystem);
  }
}
