import { createReducer, on } from '@ngrx/store';
import { 
  InitializeHangerSpecificationsSuccess, 
  InitializeSystemDefSuccess, 
  InitializeToolbeltAccordionGroupsSuccess,
  ShowSysquePopupAction} from './toolbelt.actions';
import { HangerSpecification, SystemDef, ToolGroup } from 'libs/sysque/toolbelt/data-access/src';
;



export const toolBeltFeatureKey = 'ToolBelt';

export interface ToolBeltState {
  accordionGroups: ToolGroup[];
  systemDef: SystemDef[];
  hangerSpecifications: HangerSpecification[];
  sysquePopup?: any;
}

export const initialState: ToolBeltState = {
  accordionGroups: [],
  systemDef: [],
  hangerSpecifications: [],
  sysquePopup: undefined, 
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
    sysquePopup: action.comp,
  }))
  
);
