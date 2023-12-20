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
  getCategoryListAction,
  getCategoryListActionSuccess,
  InitializeSystemInfo,
  InitializeSystemInfoSuccess,
  InitializeHangerSpecifications,
  InitializeHangerSpecificationsSuccess,
  InitializeToolbeltAccordionGroups,
  InitializeToolbeltAccordionGroupsSuccess,
  getCurateSearchOptionsAction,
  getCurateSearchOptionsActionSuccess,
  searchForCurateSearchAction,
  searchForCurateSearchActionSuccess,
  sendClosePopupAction,
  sendClosePopupActionSuccess,
  sendPopupRoutingAction,
  sendPopupRoutingActionSuccess,
  getFittingsListAction,
  getFittingsListActionSuccess,
  GetFolderPath,
  GetFolderPathSuccess,
  UpdateSystemInfo,
  InitializeRootPath,
  GetTreeViewRootDirectory,
  GetTreeViewRootDirectorySucces,
  UpdateTreeViewNodeOnExpansionChanged,
  UpdateTreeViewNodeOnExpansionChangedSuccess,
  GetResultInformationFromTreeViewFolder,
  GetResultInformationFromTreeViewFolderSuccess,
} from './toolbelt.actions';
import { ToolGroup } from '../models/tool-item-group';
import { BuildingDataApiService } from '../../../../utils/src/lib/sysque-apis/building-data-api.service';
import { ConfigurationLocationReturnCodes } from '../models/configuration-location-return-codes';
import { FittingTreeView } from '../models/fitting-tree-view-vm';
import { FileOrFolder } from "libs/sysque/toolbelt/feature/src/lib/models/fileOrFolder";
import { ResultInformation } from '../models/result-information';

describe('ToolbeltEffects', () => {
  let actions$: Observable<any>;
  let effects: ToolbeltEffects;
  const dataInitializerService = <DataInitializerService>{};
  const backendService = <BackendService>{};
  const curateSearchService = <CurateSearchService>{};
  const buildingDataApiService = <BuildingDataApiService>{};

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
        type: 'test',
        id: 'test',
        inVisibility: 'test',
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
        type: 'test',
        id: 'test',
        inVisibility: 'test',
      },
    ])
  );

  dataInitializerService.GetFolderPath = jest.fn(() => of(['test', ConfigurationLocationReturnCodes.Success]));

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
        description: 'test',
        id: 'test',
        isDefault: false,
        displayPosition: 'test',
        image: 'test',
        isEnabled: false,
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
      },
    ])
  );

  backendService.sendPopupRouting = jest.fn(() => of('ok'));
  backendService.sendClosePopupAction = jest.fn(() => of('ok'));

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

  backendService.getTreeViewRootDirectory = jest.fn(() => of([{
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
  }] as FittingTreeView[]));

  backendService.updateTreeViewNodeOnExpansionChanged = jest.fn(() => of({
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
  } as FittingTreeView));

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
    effects.InitializeToolbeltAccordionGroups.subscribe((res) => {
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

  it('should update the systems', () => {
    actions$ = of(UpdateSystemInfo);
    const spy = jest.spyOn(dataInitializerService, 'UpdateSystemInfo');
    effects.UpdateSystemInfo$.subscribe((result) => {
      expect(result).toEqual(InitializeSystemInfoSuccess({ systemInfo: result.systemInfo }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get the folder path', () => {
    actions$ = of(GetFolderPath);
    const spy = jest.spyOn(dataInitializerService, 'GetFolderPath');
    effects.GetFolderPath$.subscribe((result) => {
      expect(result).toEqual(GetFolderPathSuccess({ folderPath: result.folderPath, statusCode: result.statusCode }));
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

  it('should get CurateSearchOption', () => {
    actions$ = of(getCurateSearchOptionsAction);
    const spy = jest.spyOn(curateSearchService, 'getCurateSearchOption');
    effects.getCurateSearchOptionsAction$.subscribe((res) => {
      expect(res).toEqual(getCurateSearchOptionsActionSuccess({ response: res.response }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get CurateSearchOption', () => {
    actions$ = of(searchForCurateSearchAction);
    const spy = jest.spyOn(curateSearchService, 'getFittingDataByQuery');
    effects.searchForCurateSearchAction$.subscribe((res) => {
      expect(res).toEqual(
        searchForCurateSearchActionSuccess({
          response: res.response,
          lastCurateSearchQuery: res.lastCurateSearchQuery,
          resetIndex: res.resetIndex,
        })
      );
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

   it('should get result information from TreeViewFolderItems', () => {
    actions$ = of(GetResultInformationFromTreeViewFolder);
    const spy = jest.spyOn(curateSearchService, 'getResultInformationFromTreeViewFolderItems');
    effects.getResultInformationFromTreeViewFolderItemsAction$.subscribe((res) => {
      expect(res).toEqual(GetResultInformationFromTreeViewFolderSuccess({ resultInformation: res.resultInformation }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
   });

  it('should send routing', () => {
    actions$ = of(InitializeRootPath);
    const spy = jest.spyOn(dataInitializerService, 'InitializeRootPath');
    effects.RootPath$.subscribe((res) => {
      expect(res).toEqual(sendPopupRoutingActionSuccess({ response: res.filePath }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should getTreeViewRootDirectory', () => {
    actions$ = of(GetTreeViewRootDirectory);
    const spy = jest.spyOn(backendService, 'getTreeViewRootDirectory');
    effects.GetTreeViewRootDirectory$.subscribe((res) => {
      expect(res).toEqual(GetTreeViewRootDirectorySucces({ response: res.response }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });


  it('should getTreeViewRootDirectory', () => {
    actions$ = of(UpdateTreeViewNodeOnExpansionChanged);
    const spy = jest.spyOn(backendService, 'updateTreeViewNodeOnExpansionChanged');
    effects.UpdateTreeViewNodeOnExpansionChanged$.subscribe((res) => {
      expect(res).toEqual(UpdateTreeViewNodeOnExpansionChangedSuccess({ updatedTreeViewItem: res.updatedTreeViewItem }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

});

