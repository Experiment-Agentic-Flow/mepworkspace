/*
 * Copyright © 2023 Trimble Inc. All rights reserved.
 */

import {
  InitializeHangerSpecificationsSuccess,
  InitializeSystemInfoSuccess,
  InitializeToolbeltAccordionGroupsSuccess,
  ShowSysquePopupAction,
  setAddFittingModeAction,
  setManageModeAction,
  showAddFittingResultPanelAction,
  getCategoryListActionSuccess,
  getCurateSearchOptionsActionSuccess, searchForCurateSearchActionSuccess, UpdateSystemInfoSuccess, GetFolderPathSuccess, getFittingsListActionSuccess,
   UpdateRootPathSuccess,
  InitializeRootPathSuccess,
  GetTreeViewRootDirectorySucces,
  UpdateTreeViewNodeOnExpansionChangedSuccess,
  GetResultInformationFromTreeViewFolderSuccess,
} from './toolbelt.actions';
import { HangerSpecification } from '../../../../data-access/src/lib/domain/hanger-specification';
import { ToolGroup } from '../models/tool-item-group';
import { CurateSearchVm } from '../models/curate-search-vm';
import { SystemInfo } from '../../../../data-access/src/lib/domain/system-info';
import { TabDescription } from '../../../../data-access/src/lib/domain/tab-description';
import { ToolBeltState, initialState, toolbeltReducer } from './tool-belt.reducer';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { ConfigurationLocationReturnCodes } from '../models/configuration-location-return-codes';
import { FittingTreeView } from '../models/fitting-tree-view-vm';
import { ResultInformation } from '../models/result-information';

describe('ToolBelt Reducer', () => {
  let state: ToolBeltState;

  beforeEach(() => {
    state = initialState;
  });

  it('should return the previous state', () => {
    const result = toolbeltReducer(state, { type: 'NO ACTION' });
    expect(result).toBe(state);
  });

  it('should handle InitializeSystemDefSuccess', () => {
    const systemInfo: SystemInfo[] = [
      {
        name: '',
        id: '',
        type: '',
        inVisibility: '',
      },
    ];
    const action = InitializeSystemInfoSuccess({ systemInfo: systemInfo });
    const result = toolbeltReducer(state, action);
    expect(result.systemInfo).toEqual(systemInfo);
  });

  it('should handle UpdateSystemInfoSuccess', () => {
    const systemInfo: SystemInfo[] = [
      {
        name: '',
        id: '',
        type: '',
        inVisibility: '',
      },
    ];
    const action = UpdateSystemInfoSuccess({ systemInfo: systemInfo });
    const result = toolbeltReducer(state, action);
    expect(result.systemInfo).toEqual(systemInfo);
  });

  it('should handle GetFolderPathSuccess', () => {
    const folderPath = '';
    const statusCode = ConfigurationLocationReturnCodes.Success;
    const action = GetFolderPathSuccess({ folderPath: folderPath, statusCode: statusCode });
    const result = toolbeltReducer(state, action);
    expect(result.folderPath).toEqual(folderPath);
    expect(result.statusCode).toEqual(statusCode);
  });

  it('should handle InitializeHangerSpecificationsSuccess', () => {
    const hangerSpecifications: HangerSpecification[] = [
      {
        specId: '',
        id: '',
        type: '',
        unit: '',
        path: '',
        name: '',
        systemName: '',
        diameter: '',
        depth: '',
        width: '',
        spacing: '',
        distFromFittings: '',
        distFromCoupling: '',
        distFromBeam: '',
        errHangRodLen: '',
        errHangColor: '',
        rodDia: '',
        noOverride: '',
      },
    ];
    const action = InitializeHangerSpecificationsSuccess({ hangerSpecifications: hangerSpecifications });
    const result = toolbeltReducer(state, action);

    expect(result.hangerSpecifications).toEqual(hangerSpecifications);
  });

  it('should handle InitializeToolbeltAccordionGroupsSuccess', () => {
    const gr = {
      key: 'workspace',
      keyIcon: 'icon',
      apps: ['electrical'],
      items: [],
    };
    const accordionGroups: ToolGroup[] = [gr];
    const action = InitializeToolbeltAccordionGroupsSuccess({ accordionGroups });
    const result = toolbeltReducer(state, action);

    expect(result.accordionGroups).toEqual(accordionGroups);
  });

  it('should handle ShowSysquePopupAction', () => {
    const action = ShowSysquePopupAction({ sysquePopupConfig: null });
    const result = toolbeltReducer(state, action);

    expect(result.sysquePopupConfig).toEqual(null);
  });

  it('should show a fitting result panel', () => {
    const action = showAddFittingResultPanelAction({ mode: true });
    const result = toolbeltReducer(state, action);
    expect(result.showAddFittingResultPanel).toEqual(true);
  });

  it('should set addFittingMode to true when setAddFittingModeAction is dispatched', () => {
    const action = setAddFittingModeAction({ mode: true });
    const state = toolbeltReducer(initialState, action);
    expect(state.addFittingMode).toEqual(true);
  });

  it('should set addFittingMode to false when setAddFittingModeAction is dispatched', () => {
    const action = setAddFittingModeAction({ mode: false });
    const state = toolbeltReducer(initialState, action);
    expect(state.addFittingMode).toEqual(false);
  });

  it('should set manageMode to true when setManageModeAction is dispatched', () => {
    const action = setManageModeAction({ mode: true });
    const state = toolbeltReducer(initialState, action);
    expect(state.manageMode).toEqual(true);
  });

  it('should set manageMode to false when setManageModeAction is dispatched', () => {
    const action = setManageModeAction({ mode: false });
    const state = toolbeltReducer(initialState, action);
    expect(state.manageMode).toEqual(false);
  });

  it('should show category combo box', () => {
    const categoryList: TabDescription[] = [
      {
        tabName: '',
        tabType: '',
        isCustomContent: '',
      },
    ];
    const action = getCategoryListActionSuccess({ categoryList: categoryList });
    const result = toolbeltReducer(state, action);

    expect(result.categoryList).toEqual(categoryList);
  });

  it('should show fittings list', () => {
    const fittingsList: Item[] = [
      {
        description: '',
        id: '',
        isDefault: false,
        displayPosition: '',
        image: '',
        isEnabled: false,
        connectors: '',
        shape: '',
        lengthTooltip: '',
        manufacturer: '',
        sizeRange: '',
        serviceType: '',
        serviceColor: '',
        bendRadius: '',
        leadLength: '',
        angle: '',
      }
    ];
    const action = getFittingsListActionSuccess({ fittingsList: fittingsList });
    const result = toolbeltReducer(state, action);

    expect(result.fittingsList).toEqual(fittingsList);
  });

  it('should get last index and be equal to 1000', () => {
    const action = searchForCurateSearchActionSuccess({
      response: [],
      lastCurateSearchQuery: new CurateSearchVm(),
      resetIndex: false});

    const state = toolbeltReducer(initialState, action);
    expect(state.curateSearchLastIndex).toEqual(1000);
  });

  it('should get curate SearchOptions', () => {
    const action = getCurateSearchOptionsActionSuccess({ response: [] });

    const state = toolbeltReducer(initialState, action);
    expect(state.curateSearchOptions).toEqual([]);
  });

  it('should get root path', () => {
    const action = UpdateRootPathSuccess({ updatedRootPath: '' });

    const state = toolbeltReducer(initialState, action);
    expect(state.updateRootPath).toEqual('');
  });

  it('should initialize root path', () => {
    const action = InitializeRootPathSuccess({ filePath: '' });

    const state = toolbeltReducer(initialState, action);
    expect(state.rootPath).toEqual('');
  });


    it('should update state with root directory on GetTreeViewRootDirectorySuccess action', () => {
      const rootDirectory = { id: '1', name: 'root', children: [], text: '', isFolder: false };
      const action = GetTreeViewRootDirectorySucces({ response: rootDirectory });
      const state = toolbeltReducer(initialState, action);
      expect(state.treeViewItems).toEqual(rootDirectory);
    });

    it('should update state with expanded node on UpdateTreeViewNodeOnExpansionChangedSuccess action', () => {
      const expandedNode ={
        id: '1',
        text: 'label1',
        expanded: false,
        isFolder: true,
        scheduleID: '123',
        image: 'image1',
        fittingIDNumber: '123',
        fittingEntryID: 1,
        manufacturerName: 'manufacturer1',
        items: [
          {
            id: '1_1',
            text: 'label1_1',
            expanded: false,
            isFolder: false,
            scheduleID: '123',
            image: 'image1',
            fittingIDNumber: '123',
            fittingEntryID: 1,
            manufacturerName: 'manufacturer1',
            items: [],
          },
        ],
      } as FittingTreeView;;
      const action = UpdateTreeViewNodeOnExpansionChangedSuccess({ updatedTreeViewItem: expandedNode });
      const state = toolbeltReducer(initialState, action);
      expect(state.updatedTreeViewItem).toBe(expandedNode);
    });

    it('should update state with result information on GetResultInformationFromTreeViewFolderSuccess action', () => {
      const resultInformation = [{ 
        ManufacturerResult: 'manufacturer1',
        NameResult: 'name1',
        Path: 'path1',
        Discipline: 1,
        FittingId: 1,
        FittingIdNumber: '123',
        sizes: []
        }] as ResultInformation[];
      const action = GetResultInformationFromTreeViewFolderSuccess({ resultInformation: resultInformation });
      const state = toolbeltReducer(initialState, action);
      expect(state.treeViewResultInformation).toEqual(resultInformation);
    });
});
