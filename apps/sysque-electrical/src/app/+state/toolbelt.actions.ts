import { createAction, props } from '@ngrx/store';
import { ToolbeltActionsNames } from './toolbelt-actions-names';
import { HangerSpecification, SystemDef } from '@hcworkspace/sysque/toolbelt/data-access';
import { ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';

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
