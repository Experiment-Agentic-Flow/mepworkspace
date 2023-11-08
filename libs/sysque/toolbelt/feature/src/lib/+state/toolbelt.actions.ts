import { createAction, props } from '@ngrx/store';
import { ToolbeltActionsNames } from './toolbelt-actions-names';
import { HangerSpecification, SystemDef } from 'libs/sysque/toolbelt/data-access/src';
import { SysquePopupConfig, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';

export const InitializeToolbeltAccordionGroups = createAction(ToolbeltActionsNames.InitializeToolbeltAccordionGroups());

export const InitializeToolbeltAccordionGroupsSuccess = createAction(
  ToolbeltActionsNames.InitializeToolbeltAccordionGroupsSuccess(),
  props<{ accordionGroups: ToolGroup[] }>()
);

export const InitializeSystemDef = createAction(ToolbeltActionsNames.InitializeSystemDef());

export const InitializeSystemDefSuccess = createAction(
  ToolbeltActionsNames.InitializeSystemDefSuccess(),
  props<{ systemDef: SystemDef[] }>()
);

export const InitializeHangerSpecifications = createAction(ToolbeltActionsNames.InitializeSystemDef());

export const InitializeHangerSpecificationsSuccess = createAction(
  ToolbeltActionsNames.InitializeHangerSpecificationsSuccess(),
  props<{ hangerSpecifications: HangerSpecification[] }>()
);

export const ShowSysquePopupAction = createAction(
  ToolbeltActionsNames.ShowSysquePopupAction(),
  props<{ sysquePopupConfig: SysquePopupConfig }>()
);

export const setAddFittingModeAction = createAction(
  ToolbeltActionsNames.setAddFittingModeAction(),
  props<{ mode: boolean }>()
);

export const setManageModeAction = createAction(
  ToolbeltActionsNames.setManageModeAction(),
  props<{ mode: boolean }>()
);

export const showAddFittingResultPanelAction = createAction(
  ToolbeltActionsNames.showAddFittingResultPanelAction(),
  props<{ mode: boolean }>()
);

export const sendPopupRoutingAction = createAction(
  ToolbeltActionsNames.sendPopupRoutingAction(),
  props<{ route: string, width: number, height: number }>()
);

export const sendPopupRoutingActionSuccess = createAction(
  ToolbeltActionsNames.sendPopupRoutingActionSuccess(),
  props<{ response: string }>()
);

export const sendClosePopupAction = createAction(
  ToolbeltActionsNames.sendClosePopupAction()
);

export const sendClosePopupActionSuccess = createAction(
  ToolbeltActionsNames.sendClosePopupActionSuccess(),
  props<{ response: string }>()
);

