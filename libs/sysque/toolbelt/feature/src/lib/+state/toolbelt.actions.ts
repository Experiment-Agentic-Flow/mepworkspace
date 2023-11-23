import { createAction, props } from '@ngrx/store';
import { ToolbeltActionsNames } from './toolbelt-actions-names';
import { HangerSpecification } from 'libs/sysque/toolbelt/data-access/src';
import { SystemInfo } from '../../../../data-access/src/lib/domain/system-info';
import { SysquePopupConfig, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

export const InitializeToolbeltAccordionGroups = createAction(ToolbeltActionsNames.InitializeToolbeltAccordionGroups());

export const InitializeToolbeltAccordionGroupsSuccess = createAction(
  ToolbeltActionsNames.InitializeToolbeltAccordionGroupsSuccess(),
  props<{ accordionGroups: ToolGroup[] }>()
);

export const InitializeSystemInfo = createAction(ToolbeltActionsNames.InitializeSystemInfo());

export const InitializeSystemInfoSuccess = createAction(
  ToolbeltActionsNames.InitializeSystemInfoSuccess(),
  props<{ systemInfo: SystemInfo[] }>()
);

export const InitializeHangerSpecifications = createAction(ToolbeltActionsNames.InitializeSystemInfo());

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

export const getCategoryListAction = createAction(
  ToolbeltActionsNames.getCategoryListAction(),
  props<{ systemName: string }>()
);

export const getCategoryListActionSuccess = createAction(
  ToolbeltActionsNames.getCategoryListActionSuccess(),
  props<{ categoryList: TabDescription[] }>()
);

export const getFittingsListAction = createAction(
  ToolbeltActionsNames.getFittingsListAction(),
  props<{ systemName: string, category: string }>()
);

export const getFittingsListActionSuccess = createAction(
  ToolbeltActionsNames.getFittingsListActionSuccess(),
  props<{ fittingsList: Item[] }>()
);
