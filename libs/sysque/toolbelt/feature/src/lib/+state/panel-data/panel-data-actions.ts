import { createAction, props } from '@ngrx/store';
import { ApplyPanelDataActionsNames } from './panel-data-action-name';
import { CircuitList, PanelList, ProjectList } from '../../models/paneldata-info';

export const InitializeProjectData = createAction(ApplyPanelDataActionsNames.InitializeProjectData());

export const InitializeProjectDataSuccess = createAction(
  ApplyPanelDataActionsNames.InitializeProjectDataSuccess(),
  props<{ projectList: ProjectList[] }>()
);

export const InitializePanelData = createAction(ApplyPanelDataActionsNames.InitializePanelData());
export const InitializePanelDataSuccess = createAction(
  ApplyPanelDataActionsNames.InitializePanelDataSuccess(),
  props<{ panelList: PanelList[] }>()
);

export const InitializeCircuitData = createAction(ApplyPanelDataActionsNames.InitializeCircuitData());
export const InitializeCircuitDataSuccess = createAction(
  ApplyPanelDataActionsNames.InitializeCircuitDataSuccess(),
  props<{ circuitList: CircuitList[] }>()
);
