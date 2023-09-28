import { createReducer, on } from '@ngrx/store';
import { HangerSpecification, SystemDef } from '@hcworkspace/sysque/toolbelt/data-access';
import { ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { 
  InitializeHangerSpecificationsSuccess, 
  InitializeSystemDefSuccess, 
  InitializeToolbeltAccordionGroupsSuccess } from './toolbelt.actions';

export const toolBeltFeatureKey = 'ToolBelt';

export interface ToolBeltState {
  accordionGroups: ToolGroup[];
  systemDef: SystemDef[];
  hangerSpecifications: HangerSpecification[];
}

export const initialState: ToolBeltState = {
  accordionGroups: [],
  systemDef: [],
  hangerSpecifications: [],
};

export const toolbeltReducer = createReducer(
  initialState,

  on(InitializeToolbeltAccordionGroupsSuccess, (state, action) => ({
    ...state,
    accordionGroups: action.accordionGroups,
  })),

  on(InitializeSystemDefSuccess, (state, action) => ({
    ...state,
    systemDef: action.systemDef,
  })),

  on(InitializeHangerSpecificationsSuccess, (state, action) => ({
    ...state,
    hangerSpecifications: action.hangerSpecifications,
  }))
);
