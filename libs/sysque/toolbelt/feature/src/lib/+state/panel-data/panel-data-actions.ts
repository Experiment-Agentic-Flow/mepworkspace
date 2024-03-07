/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { ApplyPanelDataActionsNames } from './panel-data-action-name';
import { CircuitList, PanelList, ProjectList } from '../../models/paneldata-info';
import { SelectedPanelDataItem } from '../../models/selected-panel-data-items';

export const InitializeProjectData = createAction(ApplyPanelDataActionsNames.InitializeProjectData());

export const InitializeProjectDataSuccess = createAction(
  ApplyPanelDataActionsNames.InitializeProjectDataSuccess(),
  props<{ projectList: ProjectList[] }>()
);

export const InitializePanelData = createAction(ApplyPanelDataActionsNames.InitializePanelData(), 
props<{ projectName: string,initialize:boolean }>());
export const InitializePanelDataSuccess = createAction(
  ApplyPanelDataActionsNames.InitializePanelDataSuccess(),
  props<{ panelList: PanelList[] }>()
);

export const InitializeCircuitData = createAction(ApplyPanelDataActionsNames.InitializeCircuitData(),
props<{ projectName: string, panelName: string }>());
export const InitializeCircuitDataSuccess = createAction(
  ApplyPanelDataActionsNames.InitializeCircuitDataSuccess(),
  props<{ circuitList: CircuitList[] }>()
);

export const ValidatePanelCircuitData = createAction(ApplyPanelDataActionsNames.ValidatePanelCircuitData());
export const ValidatePanelCircuitDataSuccess = createAction(
  ApplyPanelDataActionsNames.ValidatePanelCircuitDataSuccess(),
  props<{ response: any }>()
);

export const ChangeApplyPanelDialogSize = createAction(
  ApplyPanelDataActionsNames.ChangeApplyPanelDialogSize(),
  props<{ height: number }>()
);

export const ChangeApplyPanelDialogSizeSuccess = createAction(
  ApplyPanelDataActionsNames.ChangeApplyPanelDialogSizeSuccess(),
  props<{ response: string }>()
);

export const ApplyPanelData = createAction(
  ApplyPanelDataActionsNames.ApplyPanelDataClick(),
  props<{ item:SelectedPanelDataItem }>()
);

export const ApplyPanelDataSuccess = createAction(
  ApplyPanelDataActionsNames.ApplyPanelDataClickSuccess(),
  props<{ response: any }>()
);
