import { createReducer, on } from '@ngrx/store';
import {
  GetFolderPathSuccess,
  InitializeHangerSpecificationsSuccess, 
  InitializeRootPathSuccess, 
  InitializeSystemInfoSuccess, 
  InitializeToolbeltAccordionGroupsSuccess,
  ShowSysquePopupAction,
  UpdateSystemInfoSuccess,
  UpdateRootPath,
  UpdateRootPathSuccess,
  getCategoryListActionSuccess,
  getCurateSearchOptionsActionSuccess,
  searchForCurateSearchActionSuccess,
  getFittingsListActionSuccess,
  setAddFittingModeAction,
  setManageModeAction,
  showAddFittingResultPanelAction,
  GetTreeViewRootDirectorySucces,
  UpdateTreeViewNodeOnExpansionChangedSuccess,
  GetResultInformationFromTreeViewFolderSuccess,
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
  showAddFittingResultPanel: boolean;
  curateSearchResult: ResultInformation[];
  curateSearchOptions: any;
  lastCurateSearchResult: any;
  curateSearchLastIndex: number;
  hideGetMoreCurateSearchResult: boolean;
  lastCurateSearchQuery?: CurateSearchVm;
  folderPath?: string;
  statusCode?: number;
  updateRootPath: string;
  rootPath:string;
  treeViewItems:any;
  updatedTreeViewItem: FittingTreeView;
  treeViewResultInformation: ResultInformation[];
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
  showAddFittingResultPanel: false,
  curateSearchResult: [],
  lastCurateSearchResult: {},
  curateSearchLastIndex: 0,
  hideGetMoreCurateSearchResult: true,
  rootPath:"",
  updateRootPath:"",
  curateSearchOptions:{
    groups:[],
    installTypes: [],
    manufacturers: [],
    productTypes: [],
    subProductTypes: [],
  },
  folderPath: '',
  statusCode: 0,
  treeViewItems:[],
  updatedTreeViewItem: new FittingTreeView(),
  treeViewResultInformation: [],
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

  on(GetFolderPathSuccess, (state, action) => {
    return ({
      ...state,
      folderPath: action.folderPath,
      statusCode: action.statusCode
    })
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

  on(showAddFittingResultPanelAction, (state, action) => ({
    ...state,
    showAddFittingResultPanel: action.mode,
  })),

  on(searchForCurateSearchActionSuccess, (state, action) => ({
    ...state,
    curateSearchResult: addCurateSearchResult(state, action.response, action.resetIndex),
    lastCurateSearchQuery: action.lastCurateSearchQuery,
    curateSearchLastIndex: action.resetIndex ? 1000 : state.curateSearchLastIndex + 1000,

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
  

  
  on(getCurateSearchOptionsActionSuccess, (state, action) => ({
    ...state,
    curateSearchOptions: action.response,

  })),

  on(GetTreeViewRootDirectorySucces, (state, action) => ({
    ...state,
    treeViewItems: action.response,
  })),

  on(UpdateTreeViewNodeOnExpansionChangedSuccess, (state, action) => ({
    ...state,
    updatedTreeViewItem: action.updatedTreeViewItem,
  })),

  on(GetResultInformationFromTreeViewFolderSuccess, (state, action) => ({
    ...state,
    treeViewResultInformation: action.resultInformation,
  }))

);

function addCurateSearchResult(state: ToolBeltState, response: ResultInformation[], resetIndex: boolean): ResultInformation[] {
  var oldResult = state.curateSearchResult;
  if (resetIndex) {
    oldResult = [];
  }
  oldResult?.forEach(element => { response.push(element) });
  return response;
}

