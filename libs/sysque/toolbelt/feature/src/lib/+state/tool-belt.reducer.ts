import { createReducer, on } from '@ngrx/store';
import {  InitializeHangerSpecificationsSuccess,  InitializeRootPathSuccess,  InitializeSystemInfoSuccess,  InitializeToolbeltAccordionGroupsSuccess,
  ShowSysquePopupAction,  UpdateSystemInfoSuccess,  UpdateRootPathSuccess,  getCategoryListActionSuccess,  getFittingsListActionSuccess,
  setAddFittingModeAction,  setManageModeAction,  initializeProjectListSuccess,  initializeWireFillListSuccess,  getProcessFittingStatusSuccess,
  checkPanelSystemSuccess,  InitializePanelListSuccess,  getDockableCircuitListSuccess,  GetHangerAndClearanceValuesSuccess,  updateIsClearanceSuccess,
  updateOnlyFittingSuccess,  updateIsHangerNeededSuccess, CheckInvalidShortcutsSuccess, GetConfigurationLocationSuccess, GetProjectsListSuccess,
} from './toolbelt.actions';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { HangerSpecification } from 'libs/sysque/toolbelt/data-access/src';
import { SysquePopupConfig, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { CurateSearchVm } from '../models/curate-search-vm';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { FittingTreeView } from '../models/fitting-tree-view-vm';
import { PanelDetails } from '../models/panel-detail';
import { BooleanObject } from '../models/boolean-object';
import { GlobalConstants } from '../constants/global-constants';
import { ElectricalSettingsReturnCodes } from '../models/electrical-settings-return-codes';
import { ProjectList } from '../models/paneldata-info';
import { state } from '@angular/animations';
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
  curateSearchLastIndex: number;
  hideGetMoreCurateSearchResult: boolean;
  lastCurateSearchQuery?: CurateSearchVm;
  updateRootPath: string;
  rootPath: string;
  treeViewItems: any;
  updatedTreeViewItem: FittingTreeView;
  projectList: string[];
  wireFillList: string[];
  varList: boolean[];
  processStatus: BooleanObject;
  isCableTaryType: BooleanObject;
  dockablePanelList: PanelDetails[];
  circuitList: string[];
  dockVariables: boolean[];
  isHangerUpdated: BooleanObject;
  isClearanceUpdated: BooleanObject;
  updatedIsOnlyFitting: BooleanObject;
  updated: BooleanObject;
  invalidShortcut: ElectricalSettingsReturnCodes;
  configurationLocation: string;
  projects: ProjectList[];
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
  curateSearchLastIndex: 0,
  hideGetMoreCurateSearchResult: true,
  rootPath: '',
  updateRootPath: '',
  treeViewItems: [],
  updatedTreeViewItem: new FittingTreeView(),
  projectList: [],
  wireFillList: [],
  varList: [],
  processStatus: { value: false } as BooleanObject,
  isCableTaryType: { value: false } as BooleanObject,
  dockablePanelList: [],
  circuitList: [],
  dockVariables: [false, false],
  isHangerUpdated: { value: false } as BooleanObject,
  isClearanceUpdated: { value: false } as BooleanObject,
  updatedIsOnlyFitting: { value: false } as BooleanObject,
  updated: { value: false } as BooleanObject,
  invalidShortcut: ElectricalSettingsReturnCodes.Success,
  configurationLocation: '',
  projects: [],
};

export const toolbeltReducer = createReducer(
  initialState,

  on(InitializeToolbeltAccordionGroupsSuccess, (state, action) => ({
    ...state,
    accordionGroups: action.accordionGroups,
  })),

  on(InitializeSystemInfoSuccess, (state, action) => {
    localStorage.setItem(GlobalConstants.SYSTEM_INFO, JSON.stringify(action.systemInfo));
    return {
      ...state,
      systemInfo: action.systemInfo,
    };
  }),

  on(UpdateSystemInfoSuccess, (state, action) => {
    localStorage.setItem(GlobalConstants.SYSTEM_INFO, JSON.stringify(action.systemInfo));
    return {
      ...state,
      systemInfo: action.systemInfo,
    };
  }),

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

  on(getCategoryListActionSuccess, (state, action) => ({
    ...state,
    categoryList: action.categoryList,
  })),

  on(getFittingsListActionSuccess, (state, action) => ({
    ...state,
    fittingsList: action.fittingsList,
  })),

  on(InitializeRootPathSuccess, (state, action) => ({
    ...state,
    rootPath: action.filePath,
  })),

  on(UpdateRootPathSuccess, (state, action) => {
    localStorage.setItem(GlobalConstants.rootPath, JSON.stringify(action.updatedRootPath));
    return {
      ...state,
      updateRootPath: action.updatedRootPath,
    };
  }),

  on(initializeProjectListSuccess, (state, action) => ({
    ...state,
    projectList: action.projectList,
  })),

  on(initializeWireFillListSuccess, (state, action) => ({
    ...state,
    wireFillList: action.wireFillList,
  })),

  on(getProcessFittingStatusSuccess, (state, action) => ({
    ...state,
    processStatus: action.status,
  })),

  on(checkPanelSystemSuccess, (state, action) => ({
    ...state,
    isCableTaryType: action.isPanelType,
  })),

  on(InitializePanelListSuccess, (state, action) => ({
    ...state,
    dockablePanelList: action.dockPanelList,
  })),

  on(getDockableCircuitListSuccess, (state, action) => ({
    ...state,
    circuitList: action.circuitList,
  })),

  on(GetHangerAndClearanceValuesSuccess, (state, action) => ({
    ...state,
    dockVariables: action.itemList,
  })),

  on(updateIsHangerNeededSuccess, (state, action) => ({
    ...state,
    isHangerUpdated: action.isHangerUpdated,
  })),

  on(updateIsClearanceSuccess, (state, action) => ({
    ...state,
    isClearanceUpdated: action.isClearanceUpdated,
  })),

  on(updateOnlyFittingSuccess, (state, action) => ({
    ...state,
    updated: action.isOnlyFittingUpdated,
  })),

  on(CheckInvalidShortcutsSuccess, (state, action) => ({
    ...state,
    invalidShortcut: action.invalidShortcut
  })),

  on(GetConfigurationLocationSuccess, (state, action) => {
    localStorage.setItem(GlobalConstants.CONFIGURATION_LOCATION, JSON.stringify(action.configurationLocation));
    return {
      ...state,
      updateRootPath: action.configurationLocation,
    };
  }),

  on(GetProjectsListSuccess, (state, action) => ({
    ...state,
    projects: action.projectList
  }))
);
