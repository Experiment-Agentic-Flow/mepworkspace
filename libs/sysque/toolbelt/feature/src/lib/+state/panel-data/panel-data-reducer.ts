import { PanelCircuitDataReturnCodes } from '../../models/panelcircuitdata-return-codes';
import { CircuitList, PanelList, ProjectList } from '../../models/paneldata-info';
import { SelectedPanelDataItems } from '../../models/selected-panelData-items';
import {
  InitializeProjectDataSuccess,
  InitializePanelDataSuccess,
  InitializeCircuitDataSuccess,
  ValidatePanelCircuitData,
  ValidatePanelCircuitDataSuccess,
  ChangeApplyPanelDialogSize,
  ApplyPanelData,
  ApplyPanelDataSuccess
} from './panel-data-actions';
import { createReducer, on } from '@ngrx/store';

export const ApplyPanelDataKey = 'ApplyPanelData';

export interface ApplyPanelDataState {
  projectList: ProjectList[];
  panelList: PanelList[];
  circuitList: CircuitList[];
  validSelection: PanelCircuitDataReturnCodes;
  height: number;
  
}

export const InitialPanelDataState: ApplyPanelDataState = {
  projectList: [],
  panelList: [],
  circuitList: [],
  validSelection: PanelCircuitDataReturnCodes.ValidSelection,
  height: 0,
  
};

export const ApplyPanelDataReducer = createReducer(
  InitialPanelDataState,
  on(InitializeProjectDataSuccess, (state, action) => ({
    ...state,
    projectList: action.projectList,
  })),
  on(InitializePanelDataSuccess, (state, action) => ({
    ...state,
    panelList: action.panelList,
  })),
  on(InitializeCircuitDataSuccess, (state, action) => ({
    ...state,
    circuitList: action.circuitList,
  })),
  on(ValidatePanelCircuitDataSuccess, (state, action) => ({
    ...state,
    validSelection: action.response,
  })),
  on(ChangeApplyPanelDialogSize, (state, action) => ({
    ...state,
    height: action.height,
  })),
  on(ApplyPanelDataSuccess, (state, action) => ({
    ...state,
    validSelection: action.response,
  }))
);