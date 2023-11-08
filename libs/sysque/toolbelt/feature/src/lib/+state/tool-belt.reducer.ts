import { createReducer, on } from '@ngrx/store';
import { 
  InitializeHangerSpecificationsSuccess, 
  InitializeSystemInfoSuccess, 
  InitializeToolbeltAccordionGroupsSuccess,
  ShowSysquePopupAction,
  getCategoryListAction,
  getCategoryListActionSuccess,
  setAddFittingModeAction,
  showAddFittingResultPanelAction} from './toolbelt.actions';
import { HangerSpecification, SystemDef } from 'libs/sysque/toolbelt/data-access/src';
import { SysquePopupConfig, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';

export const toolBeltFeatureKey = 'ToolBelt';

export interface ToolBeltState {
  accordionGroups: ToolGroup[];
  systemInfo: SystemInfo[];
  categoryList: TabDescription[];
  hangerSpecifications: HangerSpecification[];
  sysquePopupConfig?: SysquePopupConfig;
  addFittingMode: boolean;
  showAddFittingResultPanel:boolean;
}

export const initialState: ToolBeltState = {
  accordionGroups: [],
  systemInfo: [],
  categoryList: [],
  hangerSpecifications: [],
  sysquePopupConfig: undefined, 
  addFittingMode: false,
  showAddFittingResultPanel:false
};

export const toolbeltReducer = createReducer(
  initialState,

  on(InitializeToolbeltAccordionGroupsSuccess, (state, action) => ({
    ...state,
    accordionGroups: action.accordionGroups,
  })),

  on(InitializeSystemInfoSuccess, (state, action) => ({
    ...state,
    systemInfo: action.systemInfo,
  })),

  on(InitializeHangerSpecificationsSuccess, (state, action) => ({
    ...state,
    hangerSpecifications: action.hangerSpecifications,
  })),

  on(ShowSysquePopupAction, (state, action) => ({
    ...state,
    sysquePopupConfig: action.sysquePopupConfig,
  })),

  on(setAddFittingModeAction, (state, action) => ({
    ...state,
    addFittingMode: action.mode,
  })),

  on(showAddFittingResultPanelAction, (state, action) => ({
    ...state,
    showAddFittingResultPanel: action.mode,
  })),
  
  on(getCategoryListActionSuccess, (state, action) => ({
    ...state,
    categoryList: action.categoryList,
  }))
  
);
