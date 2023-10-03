import { createReducer, on } from '@ngrx/store';
import { 
  InitializeHangerSpecificationsSuccess, 
  InitializeSystemDefSuccess, 
  InitializeToolbeltAccordionGroupsSuccess,
  ShowSysquePopupAction} from './toolbelt.actions';
import { HangerSpecification, SystemDef } from 'libs/sysque/toolbelt/data-access/src';
import { SysquePopupAdDirective, SysquePopupConfig, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
;



export const toolBeltFeatureKey = 'ToolBelt';

export interface ToolBeltState {
  accordionGroups: ToolGroup[];
  systemDef: SystemDef[];
  hangerSpecifications: HangerSpecification[];
  sysquePopupConfig?: SysquePopupConfig;
}

export const initialState: ToolBeltState = {
  accordionGroups: [],
  systemDef: [],
  hangerSpecifications: [],
  sysquePopupConfig: undefined, 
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


  on(ShowSysquePopupAction, (state, action) => ({
    ...state,
    sysquePopupConfig: action.sysquePopupConfig,
  }))
  
);
