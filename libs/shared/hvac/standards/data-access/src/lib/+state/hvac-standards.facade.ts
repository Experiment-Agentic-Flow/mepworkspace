import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacStandardsPartialState } from './hvac-standards.reducer';
import * as hvacStandardsActions from './hvac-standards.actions';
import { hvacStandardsQuery } from './hvac-standards.selectors';
import { Gauge, UpdateMetalRequest, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';

@Injectable({ providedIn: 'root' })
export class HvacStandardsFacade {
  constructor(private store: Store<HvacStandardsPartialState>) { }

  metals$ = this.store.select(hvacStandardsQuery.getMetals);
  gauges$ = this.store.select(hvacStandardsQuery.getGauges);
  standards$ = this.store.select(hvacStandardsQuery.getStandards);
  // pressureClasses$ = this.store.select(hvacStandardsQuery.getPressureClasses);
  pressureClass$ = this.store.select(hvacStandardsQuery.getDimensions);
  dimensions$ = this.store.select(hvacStandardsQuery.getDimensions);
  selectedMaterialId$ = this.store.select(hvacStandardsQuery.getSelectedMaterialId);
  selectedShopId$ = this.store.select(hvacStandardsQuery.getSelectedShopId);
  selectedStandardId$ = this.store.select(hvacStandardsQuery.getSelectedStandardId);
  selectedPressureClassId$ = this.store.select(hvacStandardsQuery.getSelectedPressureClassId);

  editMetal(metalId: string, request: UpdateMetalRequest) {
    this.store.dispatch(hvacStandardsActions.editMetal({ payload: { metalId, request } }));
  }

  editStandard(standardId: string, request: UpdateStandardRequest) {
    this.store.dispatch(hvacStandardsActions.editStandard({ payload: { standardId, request } }));
  }

  initializeShop(shopName: string) {
    this.store.dispatch(hvacStandardsActions.initializeShop({ shopName }));
  }

  loadMetals(shopId: string) {
    this.store.dispatch(hvacStandardsActions.loadMetals({ shopId }));
  }

  loadStandards(shopId: string) {
    this.store.dispatch(hvacStandardsActions.loadStandards({ shopId }));
  }

  loadStandard(standardId: string) {
    this.store.dispatch(hvacStandardsActions.loadStandard({ standardId }));
  }

  setGauges(gauges: Gauge[]) {
    this.store.dispatch(hvacStandardsActions.setGauges({ gauges }));
  }

  setSelectedMaterial(materialId: string) {
    this.store.dispatch(hvacStandardsActions.setSelectedMaterial({ materialId }));
  }

  setSelectedStandard(standardId: string) {
    this.store.dispatch(hvacStandardsActions.setSelectedStandard({ standardId }));
  }

  // loadPressureClasses(standardId: string) {
  //   this.store.dispatch(hvacStandardsActions.loadPressureClasses({ standardId }));
  // }

  loadDimensions(pressureClassId: string) {
    this.store.dispatch(hvacStandardsActions.loadDimensions({ pressureClassId }));
  }

  loadPressureClass(pressureClassId: string) {
    this.store.dispatch(hvacStandardsActions.loadPressureClass({ pressureClassId }));
  }

  setSelectedPressureClass(pressureClassId: string) {
    this.store.dispatch(hvacStandardsActions.setSelectedPressureClass({ pressureClassId }));
  }

  deleteStandard(standardId: string) {
    this.store.dispatch(hvacStandardsActions.deleteStandard({ standardId }));
  }
}
