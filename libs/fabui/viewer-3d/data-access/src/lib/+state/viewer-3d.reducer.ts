import { BillOfMaterials } from '@hcworkspace/fabui/viewer3D/models';
import { createReducer, on } from '@ngrx/store';
import * as Viewer3DActions from './viewer-3d.actions';

export const BILL_OF_MATERIALS_FEATURE_KEY = 'fabBillOfMaterials';

export interface BillOfMaterialsState {
  billOfMaterials: BillOfMaterials[];
  loading: boolean;
  error: any;
}

export const initialState: BillOfMaterialsState = {
  billOfMaterials: [],
  loading: false,
  error: null,
};

export const billOfMaterialsReducer = createReducer(
  initialState,

  // Get BillOfMaterials
  on(Viewer3DActions.getBillOfMaterials, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(
    Viewer3DActions.getBillOfMaterialsSuccess,
    (state, { billOfMaterials }) => ({
      ...state,
      billOfMaterials: billOfMaterials,
      loading: false,
      error: null,
    })
  ),
  on(Viewer3DActions.getBillOfMaterialsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
);
