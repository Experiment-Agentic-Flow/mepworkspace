import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BillOfMaterialsState, BILL_OF_MATERIALS_FEATURE_KEY } from './viewer-3d.reducer';

const getBillOfMaterialsState = createFeatureSelector<BillOfMaterialsState>(BILL_OF_MATERIALS_FEATURE_KEY);
const getBillOfMaterials = createSelector(getBillOfMaterialsState, (state) => state.billOfMaterials);
const getLoading = createSelector(getBillOfMaterialsState, (state) => state.loading);
const getError = createSelector(getBillOfMaterialsState, (state) => state.error);

export const viewer3dQuery = {
  getBillOfMaterials,
  getLoading,
  getError,
};

