import { createAction, props } from '@ngrx/store';
import { ToolbeltActionsNames } from './toolbelt-actions-names';
import { SystemInfo } from '../../../../data-access/src/lib/domain/system-info';
import { TabDescription } from 'libs/sysque/toolbelt/data-access/src/lib/domain/tab-description';
import { HangerSpecification } from 'libs/sysque/toolbelt/data-access/src';
import { ResultInformation, SysquePopupConfig, ToolGroup } from '@hcworkspace/sysque/toolbelt/feature';
import { CurateSearchVm } from '../models/curate-search-vm';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ConfigurationLocationReturnCodes } from '../models/configuration-location-return-codes';
import { FittingTreeView } from '../models/fitting-tree-view-vm';

export const InitializeToolbeltAccordionGroups = createAction(ToolbeltActionsNames.InitializeToolbeltAccordionGroups());

export const InitializeToolbeltAccordionGroupsSuccess = createAction(
  ToolbeltActionsNames.InitializeToolbeltAccordionGroupsSuccess(),
  props<{ accordionGroups: ToolGroup[] }>()
);

export const InitializeSystemInfo = createAction(ToolbeltActionsNames.InitializeSystemInfo());

export const InitializeSystemInfoSuccess = createAction(
  ToolbeltActionsNames.InitializeSystemInfoSuccess(),
  props<{ systemInfo: SystemInfo[] }>()
);

export const UpdateSystemInfo = createAction(
  ToolbeltActionsNames.UpdateSystemInfo(),
);

export const UpdateSystemInfoSuccess = createAction(
  ToolbeltActionsNames.UpdateSystemInfoSuccess(),
  props<{ systemInfo: SystemInfo[] }>()
);

export const GetFolderPath = createAction(
  ToolbeltActionsNames.GetFolder()
);

export const GetFolderPathSuccess = createAction(
  ToolbeltActionsNames.GetFolderSuccess(),
  props<{ folderPath: string, statusCode: ConfigurationLocationReturnCodes }>()
);

export const InitializeHangerSpecifications = createAction(ToolbeltActionsNames.InitializeSystemInfo());

export const InitializeHangerSpecificationsSuccess = createAction(
  ToolbeltActionsNames.InitializeHangerSpecificationsSuccess(),
  props<{ hangerSpecifications: HangerSpecification[] }>()
);

export const ShowSysquePopupAction = createAction(
  ToolbeltActionsNames.ShowSysquePopupAction(),
  props<{ sysquePopupConfig: SysquePopupConfig }>()
);

export const setAddFittingModeAction = createAction(
  ToolbeltActionsNames.setAddFittingModeAction(),
  props<{ mode: boolean }>()
);

export const setManageModeAction = createAction(
  ToolbeltActionsNames.setManageModeAction(),
  props<{ mode: boolean }>()
);

export const showAddFittingResultPanelAction = createAction(
  ToolbeltActionsNames.showAddFittingResultPanelAction(),
  props<{ mode: boolean }>()
);

export const sendPopupRoutingAction = createAction(
  ToolbeltActionsNames.sendPopupRoutingAction(),
  props<{ route: string, width: number, height: number }>()
);

export const sendPopupRoutingActionSuccess = createAction(
  ToolbeltActionsNames.sendPopupRoutingActionSuccess(),
  props<{ response: string }>()
);

export const sendClosePopupAction = createAction(
  ToolbeltActionsNames.sendClosePopupAction()
);

export const sendClosePopupActionSuccess = createAction(
  ToolbeltActionsNames.sendClosePopupActionSuccess(),
  props<{ response: string }>()
);

export const getCategoryListAction = createAction(
  ToolbeltActionsNames.getCategoryListAction(),
  props<{ systemName: string }>()
);
export const searchForCurateSearchAction = createAction(
  ToolbeltActionsNames.searchForCurateSearchAction(),
  props<{ query: CurateSearchVm, resetIndex: boolean }>()
);

export const getCategoryListActionSuccess = createAction(
  ToolbeltActionsNames.getCategoryListActionSuccess(),
  props<{ categoryList: TabDescription[] }>()
);

export const searchForCurateSearchActionSuccess = createAction(
  ToolbeltActionsNames.searchForCurateSearchActionSuccess(),
  props<{ response: ResultInformation[], lastCurateSearchQuery: CurateSearchVm, resetIndex: boolean }>()
);

export const getCurateSearchOptionsAction = createAction(
  ToolbeltActionsNames.getCurateSearchOptionsAction()
);

export const getCurateSearchOptionsActionSuccess = createAction(
  ToolbeltActionsNames.getCurateSearchOptionsActionSuccess(),
  props<{ response: any }>()
);


export const getFittingsListAction = createAction(
  ToolbeltActionsNames.getFittingsListAction(),
  props<{ systemName: string, category: string }>()
);
export const UpdateRootPath = createAction(
  ToolbeltActionsNames.UpdateRootPath(),
);

export const UpdateRootPathSuccess = createAction(
  ToolbeltActionsNames.UpdateRootPathSuccess(),
  props<{ updatedRootPath: string}>()
);

export const getFittingsListActionSuccess = createAction(
  ToolbeltActionsNames.getFittingsListActionSuccess(),
  props<{ fittingsList: Item[] }>()
);

export const InitializeRootPath = createAction(ToolbeltActionsNames.InitializeRootPath());

export const InitializeRootPathSuccess = createAction(
  ToolbeltActionsNames.InitializeRootPathSuccess(),
  props<{ filePath: string }>()
);

export const GetTreeViewRootDirectory = createAction(ToolbeltActionsNames.getTreeViewRootDirectory());

export const GetTreeViewRootDirectorySucces = createAction(ToolbeltActionsNames.getTreeViewRootDirectorySuccess(),
  props<{ response: any }>());

  export const UpdateTreeViewNodeOnExpansionChanged = createAction(
    ToolbeltActionsNames.UpdateTreeViewNodeOnExpansionChanged(),
    props<{ treeViewItem: FittingTreeView }>()
  );
  
  export const UpdateTreeViewNodeOnExpansionChangedSuccess = createAction(
    ToolbeltActionsNames.UpdateTreeViewNodeOnExpansionChangedSuccess(),
    props<{ updatedTreeViewItem: FittingTreeView }>()
  );

  export const GetResultInformationFromTreeViewFolder = createAction(
    ToolbeltActionsNames.getResultInformationFromTreeViewFolderItems(),
    props<{ treeViewItems: FittingTreeView[] }>()
  );

  export const GetResultInformationFromTreeViewFolderSuccess = createAction(
    ToolbeltActionsNames.getResultInformationFromTreeViewFolderItemsSuccess(),
    props<{ resultInformation: ResultInformation[] }>()
  );

