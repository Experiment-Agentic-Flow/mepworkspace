/*
 * Copyright © 2023 Trimble Inc. All rights reserved.
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';

import { FittingTreeViewEffects } from './fitting-tree-view-effects';
import {
  GetResultInformationFromTreeViewFolder,
  GetResultInformationFromTreeViewFolderSuccess,
  GetTreeViewRootDirectory,
  GetTreeViewRootDirectorySucces,
  UpdateTreeViewNodeOnExpansionChanged,
  UpdateTreeViewNodeOnExpansionChangedSuccess,
} from './fitting-tree-view-actions';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { initialFittingTreeViewState } from './fitting-tree-view-reducer';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { BuildingDataApiService } from '../../../../../utils/src/lib/sysque-apis/building-data-api.service';
import { CurateSearchService } from '../../../../../utils/src/lib/sysque-backend/curate-search.service';

describe('ToolbeltEffects', () => {
  let actions$: Observable<any>;
  let effects: FittingTreeViewEffects;
  const backendService = <BackendService>{};
  const curateSearchService = <CurateSearchService>{};
  const buildingDataApiService = <BuildingDataApiService>{};

  backendService.sendPopupRouting = jest.fn(() => of('ok'));
  backendService.sendClosePopupAction = jest.fn(() => of(undefined));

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
    if (!(window as any).DotNetRequest) {
      (window as any).DotNetRequest = function (message: any) {
        console.log('Mock DotNetRequest handler called with message:', message);
      };
    }
    
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],

      providers: [
        FittingTreeViewEffects,
        provideMockActions(() => actions$),

        { provide: BackendService, use: backendService },
        { provide: CurateSearchService, use: curateSearchService },
        { provide: BuildingDataApiService, use: buildingDataApiService },

        provideMockStore({ initialState: initialFittingTreeViewState }),
      ],
    });

    effects = TestBed.inject(FittingTreeViewEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should get result information from TreeViewFolderItems', () => {
    actions$ = of(GetResultInformationFromTreeViewFolder);
    const spy = jest.spyOn(curateSearchService, 'getResultInformationFromTreeViewFolderItems');
    effects.getResultInformationFromTreeViewFolderItemsAction$.subscribe((res) => {
      expect(res).toEqual(GetResultInformationFromTreeViewFolderSuccess({ resultInformation: res.resultInformation }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should getTreeViewRootDirectory', () => {
    actions$ = of(GetTreeViewRootDirectory);
    const spy = jest.spyOn(backendService, 'getTreeViewRootDirectory');
    effects.getTreeViewRootDirectory$.subscribe((res) => {
      expect(res).toEqual(GetTreeViewRootDirectorySucces({ response: res.response }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should getTreeViewRootDirectory', () => {
    actions$ = of(UpdateTreeViewNodeOnExpansionChanged);
    const spy = jest.spyOn(backendService, 'updateTreeViewNodeOnExpansionChanged');
    effects.updateTreeViewNodeOnExpansionChanged$.subscribe((res) => {
      expect(res).toEqual(
        UpdateTreeViewNodeOnExpansionChangedSuccess({ updatedTreeViewItem: res.updatedTreeViewItem })
      );
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
