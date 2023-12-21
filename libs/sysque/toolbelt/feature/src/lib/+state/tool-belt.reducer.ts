import { createReducer, on } from '@ngrx/store';
import {
  InitializeHangerSpecificationsSuccess,
  InitializeRootPathSuccess,
  InitializeSystemInfoSuccess,
  InitializeToolbeltAccordionGroupsSuccess,
  ShowSysquePopupAction,
  UpdateSystemInfoSuccess,
  UpdateRootPathSuccess,
  getCategoryListActionSuccess,
  getFittingsListActionSuccess,
  setAddFittingModeAction,
  setManageModeAction,
} from './toolbelt.actions';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { HangerSpecification } from 'libs/sysque/toolbelt/data-access/src';
import { ResultInformation, SysquePopupConfig, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { CurateSearchVm } from '../models/curate-search-vm';
;
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { FittingTreeView } from '../models/fitting-tree-view-vm';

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
  // treeViewResultInformation: ResultInformation[];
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
  rootPath: "",
  updateRootPath: "",
  treeViewItems: [],
  updatedTreeViewItem: new FittingTreeView(),
 // treeViewResultInformation: [],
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

  on(UpdateSystemInfoSuccess, (state, action) => {
    localStorage.setItem('systemInfo', JSON.stringify(action.systemInfo));
    return ({
      ...state,
      systemInfo: action.systemInfo,
    });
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
    localStorage.setItem('rootPath', JSON.stringify(action.updatedRootPath));
    return ({
      ...state,
      updateRootPath: action.updatedRootPath,
    });
  }),

);
