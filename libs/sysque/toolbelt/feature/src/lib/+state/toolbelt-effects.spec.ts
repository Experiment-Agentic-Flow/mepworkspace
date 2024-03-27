/*
 * Copyright © 2023 Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { ToolbeltEffects } from './toolbelt-effects';
import { DataInitializerService } from '../../../../utils/src/lib/sysque-backend/data-initializer.service';
import { BackendService } from '../../../../utils/src/lib/sysque-backend/backend.service';
import { CurateSearchService } from '../../../../utils/src/lib/sysque-backend/curate-search.service';
import { initialState } from './tool-belt.reducer';
import {
  getCategoryListAction, getCategoryListActionSuccess, InitializeSystemInfo, InitializeSystemInfoSuccess, InitializeHangerSpecifications,
  InitializeHangerSpecificationsSuccess, InitializeToolbeltAccordionGroups, InitializeToolbeltAccordionGroupsSuccess, sendClosePopupAction,
  sendClosePopupActionSuccess, sendPopupRoutingAction, sendPopupRoutingActionSuccess, getFittingsListAction, getFittingsListActionSuccess,
  UpdateSystemInfo, InitializeRootPath, initializeProjectList, initializeProjectListSuccess, initializeWireFillList, initializeWireFillListSuccess,
  getProcessFittingStatus, getProcessFittingStatusSuccess, InitializePanelList, InitializePanelListSuccess, getDockableCircuitList, getDockableCircuitListSuccess, 
  updateIsHangerNeeded,updateIsHangerNeededSuccess, updateIsClearanceSuccess, updateIsClearance, updateOnlyFittingSuccess, updateOnlyFitting, CheckInvalidShortcuts, 
  CheckInvalidShortcutsSuccess, checkPanelSystem, checkPanelSystemSuccess, GetHangerAndClearanceValues, GetHangerAndClearanceValuesSuccess, 
  GetConfigurationLocationSuccess, GetConfigurationLocation, GetProjectsList, GetProjectsListSuccess, onAddProjectClickAction, onAddProjectClickActionSuccess,
} from './toolbelt.actions';
import { ToolGroup } from '../models/tool-item-group';
import { BuildingDataApiService } from '../../../../utils/src/lib/sysque-apis/building-data-api.service';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { FittingTreeView } from '../models/fitting-tree-view-vm';
import { ElectricalSettingsReturnCodes } from '../models/electrical-settings-return-codes';

describe('ToolbeltEffects', () => {
  let actions$: Observable<any>;
  let effects: ToolbeltEffects;
  const dataInitializerService = <DataInitializerService>{};
  const backendService = <BackendService>{};
  const curateSearchService = <CurateSearchService>{};
  const buildingDataApiService = <BuildingDataApiService>{};

  backendService.onAddProjectClick = jest.fn(() => of('ok'));
  
  dataInitializerService.InitializeToolbeltAccordionGroupsFromJson = jest.fn(() =>
    of([
      {
        key: 'test',
        keyIcon: 'test',
        apps: [],
        items: [],
      },
    ] as ToolGroup[])
  );

  dataInitializerService.InitializeSystemInfo = jest.fn(() =>
    of([
      {
        name: 'test',
        unitType: 'test',
        id: 'test',
        inVisibility: 'test',
        systemShape: 'test'
      },
    ])
  );

  backendService.getProjectsList = jest.fn(() => 
    of([
      {
        project_Name: 'test',
        id : '1'
      }
    ])
  );

  dataInitializerService.InitializeHangerSpecificationFromJson = jest.fn(() =>
    of([
      {
        specId: 'test',
        id: 'test',
        type: 'test',
        unit: 'test',
        path: 'test',
        name: 'test',
        systemName: 'test',
        diameter: 'test',
        depth: 'test',
        width: 'test',
        spacing: 'test',
        distFromFittings: 'test',
        distFromCoupling: 'test',
        distFromBeam: 'test',
        errHangRodLen: 'test',
        errHangColor: 'test',
        rodDia: 'test',
        noOverride: 'test',
      },
    ])
  );

  dataInitializerService.InitializeCategoryList = jest.fn(() =>
    of([
      {
        tabName: 'test',
        tabType: 'test',
        isCustomContent: 'test',
      },
    ])
  );
  dataInitializerService.UpdateSystemInfo = jest.fn(() =>
    of([
      {
        name: 'test',
        unitType: 'test',
        id: 'test',
        inVisibility: 'test',
        systemShape: 'test'
      },
    ])
  );

  dataInitializerService.InitializeHangerSpecificationFromJson = jest.fn(() =>
    of([
      {
        specId: 'test',
        id: 'test',
        type: 'test',
        unit: 'test',
        path: 'test',
        name: 'test',
        systemName: 'test',
        diameter: 'test',
        depth: 'test',
        width: 'test',
        spacing: 'test',
        distFromFittings: 'test',
        distFromCoupling: 'test',
        distFromBeam: 'test',
        errHangRodLen: 'test',
        errHangColor: 'test',
        rodDia: 'test',
        noOverride: 'test',
      },
    ])
  );

  dataInitializerService.InitializeFittingsList = jest.fn(() =>
    of([
      {
        name: 'test',
        fittingType: 'test',
        category: 'test',
        unit: 'test',
        descriptionInstance: 'test',
        descriptionType: 'test',
        id: 'test',
        isDefault: false,
        displayPosition: 'test',
        image: 'test',
        isDisabled: false,
        connectors: 'test',
        shape: 'test',
        lengthTooltip: 'test',
        manufacturer: 'test',
        sizeRange: 'test',
        serviceType: 'test',
        serviceColor: 'test',
        bendRadius: 'test',
        leadLength: 'test',
        angle: 'test',
        tooltipItems: [],
      },
    ] as Item[])
  );

  backendService.sendPopupRouting = jest.fn(() => of('ok'));
  backendService.sendClosePopupAction = jest.fn(() => of('ok'));
  backendService.checkInvalidShortcutsOnOpening = jest.fn(() => of(ElectricalSettingsReturnCodes.Success));
  backendService.getConfigurationLocation = jest.fn(() => of('test'));

  curateSearchService.getCurateSearchOption = jest.fn(() =>
    of({
      groups: [],
      installTypes: [],
      manufacturers: [],
      productTypes: [],
      subProductTypes: [],
    })
  );
  curateSearchService.getFittingDataByQuery = jest.fn(async () => []);

  dataInitializerService.InitializeRootPath = jest.fn(() => of('test'));
  dataInitializerService.InitializeProjectList = jest.fn(() => of([]));
  dataInitializerService.InitializeWireList = jest.fn(() => of([]));
  dataInitializerService.getHangerAndClearanceValues = jest.fn(() => of([]));
  dataInitializerService.getDockPanelList = jest.fn(() => of([]));
  dataInitializerService.getProcessStatus = jest.fn(() => of({ value: false }));
  dataInitializerService.CheckPanelSystem = jest.fn(() => of({ value: false }));
  dataInitializerService.getCircuitList = jest.fn(() => of([]));
  dataInitializerService.updateHangerNeeded = jest.fn(() => of({ value: false }));
  dataInitializerService.updateClearance = jest.fn(() => of({ value: false }));
  dataInitializerService.InitializeWireList = jest.fn(() => of([]));
  dataInitializerService.updateOnlyFitting = jest.fn(() => of({ value: false }));

  backendService.getTreeViewRootDirectory = jest.fn(() =>
    of([
      {
        id: '1',
        text: 'label1',
        expanded: false,
        isFolder: true,
        scheduleID: null,
        fittingEntryID: 1,
        manufacturerName: 'manufacturer1',
        items: [
          {
            id: '1_1',
            text: 'label1_1',
            expanded: false,
            isFolder: false,
            scheduleID: '123',
            fittingEntryID: 1,
            manufacturerName: 'manufacturer1',
            items: [],
          },
        ],
      },
    ] as FittingTreeView[])
  );

  backendService.updateTreeViewNodeOnExpansionChanged = jest.fn(() =>
    of({
      id: '1',
      text: 'label1',
      expanded: false,
      isFolder: true,
      scheduleID: null,
      fittingEntryID: 1,
      manufacturerName: 'manufacturer1',
      items: [
        {
          id: '1_1',
          text: 'label1_1',
          expanded: false,
          isFolder: false,
          scheduleID: '123',
          fittingEntryID: 1,
          manufacturerName: 'manufacturer1',
          items: [],
        },
      ],
    } as FittingTreeView)
  );

  curateSearchService.getResultInformationFromTreeViewFolderItems = jest.fn(async () => []);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],

      providers: [
        ToolbeltEffects,
        provideMockActions(() => actions$),
        { provide: DataInitializerService, use: dataInitializerService },
        { provide: BackendService, use: backendService },
        { provide: CurateSearchService, use: curateSearchService },
        { provide: BuildingDataApiService, use: buildingDataApiService },

        provideMockStore({ initialState }),
      ],
    });

    effects = TestBed.inject(ToolbeltEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should populate groups', () => {
    actions$ = of(InitializeToolbeltAccordionGroups);
    const spy = jest.spyOn(dataInitializerService, 'InitializeToolbeltAccordionGroupsFromJson');
    effects.InitializeToolbeltAccordionGroups$.subscribe((res) => {
      expect(res).toEqual(InitializeToolbeltAccordionGroupsSuccess({ accordionGroups: res.accordionGroups }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should populate system info', () => {
    actions$ = of(InitializeSystemInfo);
    const spy = jest.spyOn(dataInitializerService, 'InitializeSystemInfo');
    effects.InitializeSystemInfo$.subscribe((res) => {
      expect(res).toEqual(InitializeSystemInfoSuccess({ systemInfo: res.systemInfo }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should populate project list', () => {
    actions$ = of(GetProjectsList);
    const spy = jest.spyOn(backendService, 'getProjectsList');
    effects.GetProjectsList$.subscribe((res) => {
      expect(res).toEqual(GetProjectsListSuccess ({ projectList: res.projectList }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should update the systems', () => {
    actions$ = of(UpdateSystemInfo);
    const spy = jest.spyOn(dataInitializerService, 'UpdateSystemInfo');
    effects.UpdateSystemInfo$.subscribe((result) => {
      expect(result).toEqual(InitializeSystemInfoSuccess({ systemInfo: result.systemInfo }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should populate Hanger Specifications', () => {
    actions$ = of(InitializeHangerSpecifications);
    const spy = jest.spyOn(dataInitializerService, 'InitializeHangerSpecificationFromJson');
    effects.InitializeHangerSpecifications$.subscribe((res) => {
      expect(res).toEqual(InitializeHangerSpecificationsSuccess({ hangerSpecifications: res.hangerSpecifications }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should send routing', () => {
    actions$ = of(sendPopupRoutingAction);
    const spy = jest.spyOn(backendService, 'sendPopupRouting');
    effects.SendPopupRoutingAction$.subscribe((res) => {
      expect(res).toEqual(sendPopupRoutingActionSuccess({ response: res.response }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should send width and height for add project dialog', () => {
    actions$ = of(onAddProjectClickAction);
    const spy = jest.spyOn(backendService, 'onAddProjectClick');
    effects.OnAddProjectClickAction$.subscribe((res) => {
      expect(res).toEqual(onAddProjectClickActionSuccess());
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should send close popup', () => {
    actions$ = of(sendClosePopupAction);
    const spy = jest.spyOn(backendService, 'sendClosePopupAction');
    effects.SendClosePopupAction$.subscribe((res) => {
      expect(res).toEqual(sendClosePopupActionSuccess({ response: res.response }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should populate categories', () => {
    actions$ = of(getCategoryListAction);
    const spy = jest.spyOn(dataInitializerService, 'InitializeCategoryList');
    effects.CategoryListAction$.subscribe((res) => {
      expect(res).toEqual(getCategoryListActionSuccess({ categoryList: res.categoryList }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should populate fittings', () => {
    actions$ = of(getFittingsListAction);
    const spy = jest.spyOn(dataInitializerService, 'InitializeFittingsList');
    effects.FittingsListAction$.subscribe((res) => {
      expect(res).toEqual(getFittingsListActionSuccess({ fittingsList: res.fittingsList }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should send rootpath', () => {
    actions$ = of(InitializeRootPath);
    const spy = jest.spyOn(dataInitializerService, 'InitializeRootPath');
    effects.RootPath$.subscribe((res) => {
      expect(res).toEqual(sendPopupRoutingActionSuccess({ response: res.filePath }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should initialize project list', () => {
    actions$ = of(initializeProjectList);
    const spy = jest.spyOn(dataInitializerService, 'InitializeProjectList');
    effects.ProjectListAction$.subscribe((res) => {
      expect(res).toEqual(initializeProjectListSuccess({ projectList: res.projectList }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should initialize wirefillspec list', () => {
    actions$ = of(initializeWireFillList);
    const spy = jest.spyOn(dataInitializerService, 'InitializeWireList');
    effects.WireFillListAction$.subscribe((res) => {
      expect(res).toEqual(initializeWireFillListSuccess({ wireFillList: res.wireFillList }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should initialize initial process status', () => {
    actions$ = of(getProcessFittingStatus);
    const spy = jest.spyOn(dataInitializerService, 'getProcessStatus');
    effects.ProcessFittingStatusAction$.subscribe((res) => {
      expect(res).toEqual(getProcessFittingStatusSuccess({ status: res.status }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get system type', () => {
    actions$ = of(checkPanelSystem);
    const spy = jest.spyOn(dataInitializerService, 'CheckPanelSystem');
    effects.GetSystemTypeAction$.subscribe((res) => {
      expect(res).toEqual(checkPanelSystemSuccess({ isPanelType: res.isPanelType }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should initialize panel  list', () => {
    actions$ = of(InitializePanelList);
    const spy = jest.spyOn(dataInitializerService, 'getDockPanelList');
    effects.GetPanelListAction$.subscribe((res) => {
      expect(res).toEqual(InitializePanelListSuccess({ dockPanelList: res.dockPanelList }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should initialize circuit list', () => {
    actions$ = of(getDockableCircuitList);
    const spy = jest.spyOn(dataInitializerService, 'getCircuitList');
    effects.GetCircuitListAction$.subscribe((res) => {
      expect(res).toEqual(getDockableCircuitListSuccess({ circuitList: res.circuitList }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should initialize project list', () => {
    actions$ = of(GetHangerAndClearanceValues);
    const spy = jest.spyOn(dataInitializerService, 'getHangerAndClearanceValues');
    effects.GetHangerAndClearanceValuesAction$.subscribe((res) => {
      expect(res).toEqual(GetHangerAndClearanceValuesSuccess({ itemList: res.itemList }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get hangerneedeed status', () => {
    actions$ = of(updateIsHangerNeeded);
    const spy = jest.spyOn(dataInitializerService, 'updateHangerNeeded');
    effects.UpdateHangerNeededAction$.subscribe((res) => {
      expect(res).toEqual(updateIsHangerNeededSuccess({ isHangerUpdated: res.isHangerUpdated }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get clearance status', () => {
    actions$ = of(updateIsClearance);
    const spy = jest.spyOn(dataInitializerService, 'updateClearance');
    effects.UpdateClearanceAction$.subscribe((res) => {
      expect(res).toEqual(updateIsClearanceSuccess({ isClearanceUpdated: res.isClearanceUpdated }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get only fitting update status', () => {
    actions$ = of(updateOnlyFitting);
    const spy = jest.spyOn(dataInitializerService, 'updateOnlyFitting');
    effects.UpdateOnlyFittingAction$.subscribe((res) => {
      expect(res).toEqual(updateOnlyFittingSuccess({ isOnlyFittingUpdated: res.isOnlyFittingUpdated }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should check for invalid shortcuts on opening', () => {
    actions$ = of(CheckInvalidShortcuts);
    const spy = jest.spyOn(backendService, 'checkInvalidShortcutsOnOpening');
    effects.CheckInvalidShortcut$.subscribe((result) => {
      expect(result).toEqual(CheckInvalidShortcutsSuccess({ invalidShortcut: result.invalidShortcut }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get configuration location', () => {
    actions$ = of(GetConfigurationLocation);
    const spy = jest.spyOn(backendService, 'getConfigurationLocation');
    effects.GetConfigurationLocation$.subscribe((res) => {
      expect(res).toEqual(GetConfigurationLocationSuccess({ configurationLocation: 'test' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});