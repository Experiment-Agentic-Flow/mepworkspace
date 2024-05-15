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
  getCategoryListActionSuccess,
  UpdateSystemInfoSuccess,
  getFittingsListActionSuccess,
  UpdateRootPathSuccess,
  InitializeRootPathSuccess,
  updateOnlyFittingSuccess,
  initializeProjectListSuccess,
  initializeWireFillListSuccess,
  getProcessFittingStatusSuccess,
  checkPanelSystemSuccess,
  InitializePanelListSuccess,
  getDockableCircuitListSuccess,
  updateIsHangerNeededSuccess,
  updateIsClearanceSuccess,
  CheckInvalidShortcutsSuccess,
  GetConfigurationLocationSuccess,
  GetProjectsListSuccess,
} from './toolbelt.actions';
import { HangerSpecification } from '../../../../data-access/src/lib/domain/hanger-specification';
import { ToolGroup } from '../models/tool-item-group';
import { SystemInfo } from '../../../../data-access/src/lib/domain/system-info';
import { TabDescription } from '../../../../data-access/src/lib/domain/tab-description';
import { ToolBeltState, initialState, toolbeltReducer } from './tool-belt.reducer';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { BooleanObject } from '../models/boolean-object';
import { ElectricalSettingsReturnCodes } from '../models/electrical-settings-return-codes';
import { ProjectRecords } from '../models/project-records';
import { ImageDescriptionType } from '../../../../../shared/ui/src/lib/enums/image-description-type';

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
        unitType: '',
        inVisibility: '',
        systemShape: 'test',
        isHangerEnabled: false,
        isClearance: false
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
        unitType: '',
        inVisibility: '',
        systemShape: 'test',
        isHangerEnabled: false,
        isClearance: false
      },
    ];
    const action = UpdateSystemInfoSuccess({ systemInfo: systemInfo });
    const result = toolbeltReducer(state, action);
    expect(result.systemInfo).toEqual(systemInfo);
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
        name: '',
        fittingType: '',
        category: '',
        unit: '',
        descriptionInstance: '',
        descriptionType: '',
        id: '',
        isDefault: false,
        displayPosition: '',
        image: '',
        isDisabled: false,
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
        tooltipItems: [],
        spacing: '',
        distFromFittings: '',
        distFromCouplings: '',
        distFromBeam: '',
        diameter: '',
        depth: '',
        width: '',
        errorRodLength: '',
        errorHangerColor: '',
        rodDiameter: '',
        noOverride: false,
        itemType: '',
        isEditViewSettings: false,
        isHanger: '',
        isSysQueConnectOn: false,
        offSetType: '',
        bendType: '',
        specId: '',
        defaultFor: '',
        position: '',
        imageDescriptionType: ImageDescriptionType.INN,
        itemPath: '',
        systemName: '',
        isFromEdit: false,
        isFromDuplicate: false,
        electricalType: '',
        isClearence: false,
        partType: '',
        isWall: false,
        connectorCount: 0,
        serviceTypeColor: '',
        lineWeight: '',
        linePattern: '',
        length: '',
        serviceTypes: [],
        supportDiscipline: '',
        parameters: undefined,
        pushParameters: "",
        csvName: '',
        centerRadius: '',
        height: '',
        material: '',
        panelCircuitChecked: false,
        totalBendRun: '',
        addedWireLength: '',
        IsEquipment: false
      }
    ];
    const action = getFittingsListActionSuccess({ fittingsList: fittingsList });
    const result = toolbeltReducer(state, action);

    expect(result.fittingsList).toEqual(fittingsList);
  });

  it('should get configuration location', () => {
    const action = GetConfigurationLocationSuccess({ configurationLocation: '' });

    const state = toolbeltReducer(initialState, action);
    expect(state.configurationLocation).toEqual('');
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

  it('should handle initializeProjectListSuccess', () => {
    const projectList = [];
    const action = initializeProjectListSuccess({ projectList });
    const result = toolbeltReducer(initialState, action);
    expect(result.projectList).toEqual(projectList);
  });

  it('should handle initializeWireFillListSuccess', () => {
    const wireFillList = [];
    const action = initializeWireFillListSuccess({ wireFillList });
    const result = toolbeltReducer(initialState, action);
    expect(result.wireFillList).toEqual(wireFillList);
  });

  it('should handle getProcessFittingStatusSuccess', () => {
    const status: BooleanObject = { value: false };
    const action = getProcessFittingStatusSuccess({ status });
    const result = toolbeltReducer(initialState, action);
    expect(result.processStatus).toEqual(status);
  });

  it('should handle checkPanelSystemSuccess', () => {
    const isPanelType: BooleanObject = { value: false };
    const action = checkPanelSystemSuccess({ isPanelType });
    const result = toolbeltReducer(initialState, action);
    expect(result.isCableTaryType).toEqual(isPanelType);
  });

  it('should handle InitializePanelListSuccess', () => {
    const dockPanelList = [];
    const action = InitializePanelListSuccess({ dockPanelList });
    const result = toolbeltReducer(initialState, action);
    expect(result.dockablePanelList).toEqual(dockPanelList);
  });

  it('should handle getDockableCircuitListSuccess', () => {
    const circuitList = [];
    const action = getDockableCircuitListSuccess({ circuitList });
    const result = toolbeltReducer(initialState, action);
    expect(result.circuitList).toEqual(circuitList);
  });

  it('should handle updateIsHangerNeededSuccess', () => {
    const isHangerUpdated: BooleanObject = { value: false };
    const action = updateIsHangerNeededSuccess({ isHangerUpdated });
    const result = toolbeltReducer(initialState, action);
    expect(result.isHangerUpdated).toEqual(isHangerUpdated);
  });

  it('should handle updateIsClearanceSuccess', () => {
    const isClearanceUpdated: BooleanObject = { value: false };
    const action = updateIsClearanceSuccess({ isClearanceUpdated });
    const result = toolbeltReducer(initialState, action);
    expect(result.isClearanceUpdated).toEqual(isClearanceUpdated);
  });

  it('should handle updateOnlyFittingSuccess', () => {
    const isOnlyFittingUpdated = { value: true };
    const action = updateOnlyFittingSuccess({ isOnlyFittingUpdated });
    const result = toolbeltReducer(initialState, action);
    expect(result.updated).toEqual(isOnlyFittingUpdated);
  });

  it('should handle checkInvalidShortcutsSuccess', () => {
    const invalidShortcut = ElectricalSettingsReturnCodes.Success;
    const action = CheckInvalidShortcutsSuccess({ invalidShortcut });
    const result = toolbeltReducer(initialState, action);
    expect(result.invalidShortcut).toEqual(invalidShortcut);
  });

  it('should handle GetProjectsListSuccess', () => {
    const projectList: ProjectRecords[] = [
      {
        project_Name: '',
        id: '1',
      },
    ];
    const action = GetProjectsListSuccess({ projectList: projectList });
    const result = toolbeltReducer(initialState, action);
    expect(result.projects).toEqual(projectList);
  });
});
