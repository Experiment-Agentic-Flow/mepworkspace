import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacStandardsPartialState } from './hvac-standards.reducer';
import * as hvacStandardsActions from './hvac-standards.actions';
import { hvacStandardsQuery } from './hvac-standards.selectors';
import {
  CreateDimensionRequest,
  CreatePressureClassRequest,
  CreateShopRequest,
  CreateStandardRequest,
  Gauge,
  UiStandard,
  UpdateDimensionRequest,
  ReplaceMaterialRequest,
  ReplacePressureClassRequest,
  UpdateStandard,
  UpdateGaugeRequest,
} from '@hcworkspace/shared/hvac/standards/model';

@Injectable({ providedIn: 'root' })
export class HvacStandardsFacade {
  constructor(private store: Store<HvacStandardsPartialState>) {}

  materials$ = this.store.select(hvacStandardsQuery.getMaterials);
  gauges$ = this.store.select(hvacStandardsQuery.getGauges);
  standards$ = this.store.select(hvacStandardsQuery.getStandards);
  dimensions$ = this.store.select(hvacStandardsQuery.getDimensions);
  selectedMaterialId$ = this.store.select(hvacStandardsQuery.getSelectedMaterialId);
  selectedShopId$ = this.store.select(hvacStandardsQuery.getSelectedShopId);
  selectedStandardId$ = this.store.select(hvacStandardsQuery.getSelectedStandardId);
  selectedPressureClassId$ = this.store.select(hvacStandardsQuery.getSelectedPressureClassId);
  selectedProjectId$ = this.store.select(hvacStandardsQuery.getSelectedProjectId);
  isSpinnerVisible$ = this.store.select(hvacStandardsQuery.getIsSpinnerVisible);

  createStandard(request: CreateStandardRequest) {
    this.store.dispatch(hvacStandardsActions.createStandard({ createStandardRequest: request }));
  }

  editMaterial(materialId: string, request: ReplaceMaterialRequest) {
    this.store.dispatch(hvacStandardsActions.editMaterial({ payload: { materialId, request } }));
  }

  editStandard(standardId: string, updateStandardModel: UpdateStandard) {
    this.store.dispatch(hvacStandardsActions.editStandard({ payload: { standardId, updateStandardModel } }));
  }

  initializeShop(shopRequest: CreateShopRequest) {
    this.store.dispatch(hvacStandardsActions.initializeShop({ shopRequest }));
  }

  loadMaterials(shopId: string) {
    this.store.dispatch(hvacStandardsActions.loadMaterials({ shopId }));
  }

  loadStandards(shopId: string, projectId: string = null) {
    this.store.dispatch(hvacStandardsActions.loadStandards({ payload: { shopId, projectId } }));
  }

  importShopStandards(shopId: string, projectId: string, shopStandardsToImport: CreateStandardRequest[]) {
    this.store.dispatch(hvacStandardsActions.importShopStandards({ shopId, projectId, shopStandardsToImport }));
  }

  loadPressureClasses(standardId: string) {
    this.store.dispatch(hvacStandardsActions.loadPressureClasses({ standardId }));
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

  deleteStandard(standard: UiStandard) {
    this.store.dispatch(hvacStandardsActions.deleteStandard({ standard }));
  }

  createPressureClass(request: CreatePressureClassRequest) {
    this.store.dispatch(hvacStandardsActions.createPressureClass({ request }));
  }

  deletePressureClass(pressureClassId: string) {
    this.store.dispatch(hvacStandardsActions.deletePressureClass({ pressureClassId }));
  }

  editPressureClass(pressureClassId: string, request: ReplacePressureClassRequest) {
    this.store.dispatch(hvacStandardsActions.editPressureClass({ payload: { pressureClassId, request } }));
  }

  createDimension(request: CreateDimensionRequest) {
    this.store.dispatch(hvacStandardsActions.createDimension({ request }));
  }

  setSelectedProject(projectId: string) {
    this.store.dispatch(hvacStandardsActions.setSelectedProject({ projectId }));
  }

  editGauge(gaugeId: string, request: UpdateGaugeRequest) {
    this.store.dispatch(hvacStandardsActions.editGauge({ payload: { gaugeId, request } }));
  }
}
