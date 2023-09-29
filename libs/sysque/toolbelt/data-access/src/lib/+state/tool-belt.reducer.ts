import { createReducer, on } from '@ngrx/store';
import { 
  InitializeHangerSpecificationsSuccess, 
  InitializeSystemDefSuccess, 
  InitializeToolbeltAccordionGroupsSuccess,
  SetInfoDialogVisibleAction } from './toolbelt.actions';
import { HangerSpecification, SystemDef, ToolGroup } from 'libs/sysque/toolbelt/data-access/src';
;



export const toolBeltFeatureKey = 'ToolBelt';

export interface ToolBeltState {
  accordionGroups: ToolGroup[];
  systemDef: SystemDef[];
  hangerSpecifications: HangerSpecification[];
  InfoDialogVisible: boolean;
}

export const initialState: ToolBeltState = {
  accordionGroups: [],
  systemDef: [],
  hangerSpecifications: [],
  InfoDialogVisible: false,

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
  })),


  on(SetInfoDialogVisibleAction, (state, action) => ({
    ...state,
    InfoDialogVisible: action.InfoDialogVisible,
  }))
);
