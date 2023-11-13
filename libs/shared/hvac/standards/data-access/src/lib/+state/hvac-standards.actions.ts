import {
  Gauge, Material, ReplaceMaterialRequest, UiStandard, UpdateStandard,
  CreateStandardRequest, Dimension, UpdateDimensionRequest, CreatePressureClassRequest,
  PressureClass, ReplacePressureClassRequest, CreateDimensionRequest,
  CreateShopRequest, ShopStandard, UpdateGaugeRequest
} from './../../../../../../hvac/standards/model/src/index';
import { createAction, props } from '@ngrx/store';

export const createShop = createAction(
  '[HvacStandards] Create Shop',
  props<{ createShopRequest: CreateShopRequest }>()
);
export const createStandard = createAction(
  '[HvacStandards] Create Standard',
  props<{ createStandardRequest: CreateStandardRequest }>()
);
export const createStandardSuccess = createAction(
  '[HvacStandards] Create Standard Success',
  props<{ standard: UiStandard }>()
);
export const createStandardFailure = createAction(
  '[HvacStandards] Create Standard Failure',
  props<{ payload: any }>()
);
export const editMaterial = createAction(
  '[HvacStandards] Edit Material',
  props<{ payload: { materialId: string, request: ReplaceMaterialRequest } }>()
);
export const editMaterialSuccess = createAction(
  '[HvacStandards] Edit Material Success',
  props<{ payload: Material }>()
);
export const editMaterialFailure = createAction(
  '[HvacStandards] Edit Material Failure',
  props<{ payload: any }>()
);
export const editStandard = createAction(
  '[HvacStandards] Edit Standard',
  props<{ payload: { standardId: string, updateStandardModel: UpdateStandard } }>()
);
export const editStandardSuccess = createAction(
  '[HvacStandards] Edit Standard Success',
  props<{ payload: UiStandard }>()
);
export const editStandardFailure = createAction(
  '[HvacStandards] Edit Standard Failure',
  props<{ payload: any }>()
);
export const initializeShop = createAction(
  '[HvacStandards] Initialize Shop',
  props<{ shopRequest: CreateShopRequest }>()
);
export const loadGaugesSuccess = createAction(
  '[HvacStandards] Load Gauges Success',
  props<{ gauges: Gauge[] }>()
);
export const loadGaugesFailure = createAction(
  '[HvacStandards] Load Gauges Failure'
);
export const loadMaterials = createAction(
  '[HvacStandards] Load Materials',
  props<{ shopId: string }>()
);
export const loadMaterialsSuccess = createAction(
  '[HvacStandards] Load Materials Success',
  props<{ materials: Material[] }>()
);
export const loadMaterialsFailure = createAction(
  '[HvacStandards] Load Materials Failure'
);
export const setGauges = createAction(
  '[HvacStandards] Set Gauges',
  props<({ gauges: Gauge[] })>()
);
export const setSelectedMaterial = createAction(
  '[HvacStandards] Set Selected Material',
  props<({ materialId: string })>()
);
export const setSelectedStandard = createAction(
  '[HvacStandards] Set Selected Standard',
  props<({ standardId: string })>()
);
export const shopSelectedSuccess = createAction(
  '[HvacStandards] Shop Selected Success',
  props<{ selectedShopId: string, currency: string }>()
);
export const shopSelectedFailure = createAction(
  '[HvacStandards] Shops Selected Failure',
  props<{ message: string; error: any }>()
);
export const loadStandards = createAction(
  '[HvacStandards] Load Standards',
  props<{ payload: { shopId: string, projectId: string } }>()
);
export const loadStandardsSuccess = createAction(
  '[HvacStandards] Load Standards Success',
  props<{ standards: UiStandard[] }>()
);
export const loadStandardsFailure = createAction(
  '[HvacStandards] Load Standards Failure'
);
export const loadPressureClasses = createAction(
  '[HvacStandards] Load Pressure Classes',
  props<{ standardId: string }>()
);
export const loadPressureClassesSuccess = createAction(
  '[HvacStandards] Load Pressure Classes Success',
  props<{ standardId: string, pressureClasses: PressureClass[] }>()
);
export const loadPressureClassesFailure = createAction(
  '[HvacStandards] Load Pressure Classes Failure'
);
export const deleteStandard = createAction(
  '[HvacStandards] Delete Standard',
  props<{ standard: UiStandard }>()
);
export const deleteStandardSuccess = createAction(
  '[HvacStandards] Delete Standard Success',
  props<{ standardId: string }>()
);
export const deleteStandardFailure = createAction(
  '[HvacStandards] Delete Standard Failure'
);
export const setSelectedPressureClass = createAction(
  '[HvacStandards] Set Selected Pressure Class',
  props<({ pressureClassId: string })>()
);
export const loadDimensions = createAction(
  '[HvacStandards] Load Dimensions',
  props<{ pressureClassId: string }>()
);
export const loadDimensionsSuccess = createAction(
  '[HvacStandards] Load Dimensions Success',
  props<{ dimensions: Dimension[] }>()
);
export const loadDimensionsFailure = createAction(
  '[HvacStandards] Load Dimensions Failure'
);
export const editDimension = createAction(
  '[HvacStandards] Edit Dimension',
  props<{ payload: { dimensionId: string, request: UpdateDimensionRequest } }>()
);
export const editDimensionSuccess = createAction(
  '[HvacStandards] Edit Dimension Success',
  props<{ payload: Dimension }>()
);
export const editDimensionFailure = createAction(
  '[HvacStandards] Edit Dimension Failure',
  props<{ payload: any }>()
);
export const createPressureClass = createAction(
  '[HvacStandards] Create Pressure',
  props<{ request: CreatePressureClassRequest }>()
);
export const createPressureClassSuccess = createAction(
  '[HvacStandards] Create Pressure Success',
  props<{ pressureClass: PressureClass, standardId: string }>()
);
export const createPressureClassFailure = createAction(
  '[HvacStandards] Create Pressure Failure',
  props<{ payload: any }>()
);
export const deletePressureClass = createAction(
  '[HvacStandards] Delete Pressure Class',
  props<{ pressureClassId: string }>()
);
export const deletePressureClassSuccess = createAction(
  '[HvacStandards] Delete Pressure Class Success',
  props<{ pressureClassId: string }>()
);
export const deletePressureClassFailure = createAction(
  '[HvacStandards] Delete Pressure Class Failure'
);
export const editPressureClass = createAction(
  '[HvacStandards] Edit Pressure Class',
  props<{ payload: { pressureClassId: string, request: ReplacePressureClassRequest } }>()
);
export const editPressureClassSuccess = createAction(
  '[HvacStandards] Edit Pressure Class Success',
  props<{ payload: PressureClass }>()
);
export const editPressureClassFailure = createAction(
  '[HvacStandards] Edit Pressure Class Failure',
  props<{ payload: any }>()
);
export const deleteDimension = createAction(
  '[HvacStandards] Delete Dimension',
  props<{ dimensionId: string }>()
);
export const deleteDimensionSuccess = createAction(
  '[HvacStandards] Delete Dimension Success',
  props<{ dimensionId: string }>()
);
export const deleteDimensionFailure = createAction(
  '[HvacStandards] Delete Dimension Failure'
);
export const createDimension = createAction(
  '[HvacStandards] Create Dimension',
  props<{ request: CreateDimensionRequest }>()
);
export const createDimensionSuccess = createAction(
  '[HvacStandards] Create Dimension Success',
  props<{ payload: Dimension }>()
);
export const createDimensionFailure = createAction(
  '[HvacStandards] Create Dimension Failure',
  props<{ payload: any }>()
);
export const setSelectedProject = createAction(
  '[HvacStandards] Set Selected Project',
  props<({ projectId: string })>()
);

export const importShopStandards = createAction(
  '[HvacStandards] Import Shop Standards',
  props<{ shopId: string, projectId: string, shopStandardsToImport: CreateStandardRequest[] }>()
);

export const importShopStandardsSuccess = createAction(
  '[HvacStandards] Import Shop Standards Success',
  props<{ standards: UiStandard[] }>()
);

export const importShopStandardsFailure = createAction(
  '[HvacStandards] Import Shop Standards  Failure'
);

export const editGauge = createAction(
  '[HvacStandards] Edit Gauge',
  props<{ payload: { gaugeId: string, request: UpdateGaugeRequest } }>()
);
export const editGaugeSuccess = createAction(
  '[HvacStandards] Edit Gauge Success',
  props<{ payload: Gauge }>()
);
export const editGaugeFailure = createAction(
  '[HvacStandards] Edit Gauge Failure',
  props<{ payload: any }>()
);