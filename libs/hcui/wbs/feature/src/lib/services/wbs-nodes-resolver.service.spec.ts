import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { WbsNodesResolver } from './wbs-nodes-resolver.service';

describe('WbsNodesResolver', () => {
  let actions$: Observable<Action>;
  let wbsApi: HcuiWbsApi;
  let hcuiEstimatesApi: HcuiEstimatesApi;

  const mockRoute = {} as ActivatedRouteSnapshot;
  const mockState = {} as RouterStateSnapshot;

  const FOREST_ID = '1244forest';
  const ESTIMATE_TREES = [{ id: 'estimateId', treeId: 'estimateTree', name: '', color: '' }];

  beforeEach(() => {
    actions$ = of();

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      estimateWbsTreeList$: of(ESTIMATE_TREES),
    });

    wbsApi = MockService(HcuiWbsApi, {
      customerForestId: signal(FOREST_ID),
      nodesLoaded$: of(false),
      isForestTreeDataLoaded: jest.fn(),
      loadNodes: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: HcuiWbsApi, useValue: wbsApi },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should return true immediately if nodes are already loaded', (done) => {
    jest.spyOn(wbsApi, 'isForestTreeDataLoaded').mockReturnValue(true);

    TestBed.runInInjectionContext(() => {
      (WbsNodesResolver(mockRoute, mockState) as Observable<boolean>).subscribe((result) => {
        expect(result).toBe(true);
        expect(wbsApi.isForestTreeDataLoaded).toHaveBeenCalledTimes(1);
        expect(wbsApi.isForestTreeDataLoaded).toHaveBeenCalledWith(FOREST_ID, ['estimateId']);
        expect(wbsApi.loadNodes).not.toHaveBeenCalled();
        done();
      });
    });
  });

  it('should load nodes if they are not already loaded and return true on success', (done) => {
    jest.spyOn(wbsApi, 'isForestTreeDataLoaded').mockReturnValue(false);
    wbsApi.nodesLoaded$ = of(true);
    actions$ = of(WbsActions.loadNodesSuccess({ tags: [] }));

    TestBed.runInInjectionContext(() => {
      (WbsNodesResolver(mockRoute, mockState) as Observable<boolean>).subscribe((result) => {
        expect(wbsApi.isForestTreeDataLoaded).toHaveBeenCalledWith(FOREST_ID, ['estimateId']);
        expect(wbsApi.loadNodes).toHaveBeenCalledTimes(1);
        expect(wbsApi.loadNodes).toHaveBeenCalledWith([
          { forestId: FOREST_ID, treeId: 'estimateId', deletedNodes: true },
        ]);
        expect(result).toBe(true);
        done();
      });
    });
  });

  it('should not try to load nodes if customerForestId is null and complete without emitting', (done) => {
    wbsApi.customerForestId = signal(null);
    let hasEmitted = false;

    TestBed.runInInjectionContext(() => {
      (WbsNodesResolver(mockRoute, mockState) as Observable<boolean>).subscribe({
        next: () => (hasEmitted = true),
        complete: () => {
          expect(wbsApi.loadNodes).not.toHaveBeenCalled();
          expect(hasEmitted).toBe(false);
          done();
        },
      });
    });
  });

  it('should throw an error if loading nodes fails', (done) => {
    jest.spyOn(wbsApi, 'isForestTreeDataLoaded').mockReturnValue(false);
    const errorAction = WbsActions.loadNodesError();
    actions$ = of(errorAction);

    TestBed.runInInjectionContext(() => {
      (WbsNodesResolver(mockRoute, mockState) as Observable<boolean>).subscribe({
        next: () => {
          done.fail('Expected an error, but the observable emitted a success value.');
        },
        error: (error) => {
          expect(error).toBeDefined();
          // The error thrown by the resolver is the actual action object
          expect(error).toEqual(errorAction);
          expect(wbsApi.loadNodes).toHaveBeenCalledTimes(1);
          done();
        },
      });
    });
  });
});
