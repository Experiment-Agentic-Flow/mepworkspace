import { createReducer, on } from '@ngrx/store';
import { 
  InitializeHangerSpecificationsSuccess, 
  InitializeSystemInfoSuccess, 
  InitializeToolbeltAccordionGroupsSuccess,
  ShowSysquePopupAction,
  getCategoryListActionSuccess,
  getFittingsListActionSuccess,
  setAddFittingModeAction,
  setManageModeAction,
  showAddFittingResultPanelAction} from './toolbelt.actions';
import { HangerSpecification } from 'libs/sysque/toolbelt/data-access/src';
import { SysquePopupConfig, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

export const toolBeltFeatureKey = 'ToolBelt';

export interface ToolBeltState {
  accordionGroups: ToolGroup[];
  systemInfo: SystemInfo[];
  categoryList: TabDescription[];
  fittingsList: Item[];
  hangerSpecifications: HangerSpecification[];
  sysquePopupConfig?: SysquePopupConfig;
  addFittingMode: boolean;
  manageMode: boolean;
  showAddFittingResultPanel:boolean;
}

export const initialState: ToolBeltState = {
  accordionGroups: [],
  systemInfo: [],
  categoryList: [],
  fittingsList: [],
  hangerSpecifications: [],
  sysquePopupConfig: undefined, 
  addFittingMode: false,
  manageMode: false,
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

  on(setManageModeAction, (state, action) => ({
    ...state,
    manageMode: action.mode,
  })),

  on(showAddFittingResultPanelAction, (state, action) => ({
    ...state,
    showAddFittingResultPanel: action.mode,
  })),
  
  on(getCategoryListActionSuccess, (state, action) => ({
    ...state,
    categoryList: action.categoryList,
  })),
  
  on(getFittingsListActionSuccess, (state, action) => ({
    ...state,
    fittingsList: action.fittingsList,
  }))
  
);
