import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacStandardsPartialState } from './hvac-standards.reducer';
import * as hvacStandardsActions from './hvac-standards.actions';
import { hvacStandardsQuery } from './hvac-standards.selectors';
import { CreateDimensionRequest, CreatePressureClassRequest, CreateStandardRequest, Gauge, Shape, UpdateDimensionRequest, UpdateMetalRequest, UpdatePressureClassRequest, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';

@Injectable({ providedIn: 'root' })
export class HvacStandardsFacade {
  constructor(private store: Store<HvacStandardsPartialState>) { }

  metals$ = this.store.select(hvacStandardsQuery.getMetals);
  gauges$ = this.store.select(hvacStandardsQuery.getGauges);
  standards$ = this.store.select(hvacStandardsQuery.getStandards);
  dimensions$ = this.store.select(hvacStandardsQuery.getDimensions);
  selectedMaterialId$ = this.store.select(hvacStandardsQuery.getSelectedMaterialId);
  selectedShopId$ = this.store.select(hvacStandardsQuery.getSelectedShopId);
  selectedStandardId$ = this.store.select(hvacStandardsQuery.getSelectedStandardId);
  selectedPressureClassId$ = this.store.select(hvacStandardsQuery.getSelectedPressureClassId);

  createStandard(request: CreateStandardRequest) {
    this.store.dispatch(hvacStandardsActions.createStandard({ createStandardRequest: request }));
  }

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

  loadDimensions(pressureClassId: string) {
    this.store.dispatch(hvacStandardsActions.loadDimensions({ pressureClassId }));
  }

  editDimension(dimensionId: string, request: UpdateDimensionRequest) {
    this.store.dispatch(hvacStandardsActions.editDimension({ payload: { dimensionId, request } }));
  }

  deleteDimension(dimensionId: string) {
    this.store.dispatch(hvacStandardsActions.deleteDimension({ dimensionId }));
  }

  setSelectedPressureClass(pressureClassId: string) {
    this.store.dispatch(hvacStandardsActions.setSelectedPressureClass({ pressureClassId }));
  }

  deleteStandard(standardId: string) {
    this.store.dispatch(hvacStandardsActions.deleteStandard({ standardId }));
  }

  createPressureClass(request: CreatePressureClassRequest) {
    this.store.dispatch(hvacStandardsActions.createPressureClass({ request }));
  }

  deletePressureClass(pressureClassId: string) {
    this.store.dispatch(hvacStandardsActions.deletePressureClass({ pressureClassId }));
  }

  editPressureClass(pressureClassId: string, request: UpdatePressureClassRequest) {
    this.store.dispatch(hvacStandardsActions.editPressureClass({ payload: { pressureClassId, request } }));
  }

  createDimension(request: CreateDimensionRequest) {
    this.store.dispatch(hvacStandardsActions.createDimension({ request }));
  }
}
