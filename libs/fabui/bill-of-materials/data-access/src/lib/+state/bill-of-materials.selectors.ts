import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BILL_OF_MATERIALS_FEATURE_KEY, BillOfMaterialsState } from './bill-of-materials.reducer';

export const selectBillOfMaterialsState = createFeatureSelector<BillOfMaterialsState>(BILL_OF_MATERIALS_FEATURE_KEY);

export const selectBillOfMaterialsReady = createSelector(selectBillOfMaterialsState, (state) => state.ready);

export const selectBillOfMaterialsApiVersion = createSelector(selectBillOfMaterialsState, (state) => state.apiVersion);

export const selectBillOfMaterialsSelection = createSelector(selectBillOfMaterialsState, (state) => state.selection);

export const selectBillOfMaterialsLoadedModelIds = createSelector(
  selectBillOfMaterialsState,
  (state) => state.loadedModelIds
);

export const selectBillOfMaterialsLastError = createSelector(selectBillOfMaterialsState, (state) => state.lastError);

export const selectBillOfMaterialsIncompatible = createSelector(
  selectBillOfMaterialsState,
  (state) => state.incompatible
);
