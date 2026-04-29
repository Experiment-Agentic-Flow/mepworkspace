import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { CloseoutActionTypes, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { firstValueFrom, Observable, ReplaySubject, of } from 'rxjs';
import { CostAllocationResolverService } from './cost-allocation-resolver.service';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

describe('CostAllocationResolverService', () => {
  let actions$: ReplaySubject<any>;
  let closeoutFacade: CloseoutFacade;
  let estimatesApi: EstimatesApi;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let wbsApi: HcuiWbsApi;

  const mockWbsTrees = [
    { name: 'Area', id: 'tree-1', color: '#000000' },
    { name: 'Phase', id: 'tree-2', color: '#000000' },
  ];

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    closeoutFacade = MockService(CloseoutFacade, {
      loadCostAllocation: jest.fn(),
    });

    estimatesApi = MockService(EstimatesApi);
    Object.defineProperty(estimatesApi, 'selectedEstimateId', {
      value: signal('test-estimate-123'),
      writable: true,
    });

    hcuiEstimatesApi = MockService(HcuiEstimatesApi);
    Object.defineProperty(hcuiEstimatesApi, 'estimateWbsTreeList', {
      value: jest.fn().mockReturnValue(mockWbsTrees),
      writable: true,
    });

    wbsApi = MockService(HcuiWbsApi);
    Object.defineProperty(wbsApi, 'loadNodes', {
      value: jest.fn(),
      writable: true,
    });
    Object.defineProperty(wbsApi, 'nodesLoaded$', {
      value: of(true) as any,
      writable: true,
    });
    Object.defineProperty(wbsApi, 'customerForestId', {
      value: jest.fn().mockReturnValue('forest-1'),
      writable: true,
    });

    TestBed.configureTestingModule({
      providers: [
        provideMockActions(() => actions$),
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        { provide: HcuiWbsApi, useValue: wbsApi },
      ],
    });
  });

  it('should be defined', () => {
    expect(CostAllocationResolverService).toBeDefined();
  });

  it('should throw error when no estimate is selected', async () => {
    (estimatesApi as any).selectedEstimateId = signal<string | null>(null);

    await expect(
      firstValueFrom(
        TestBed.runInInjectionContext(() => CostAllocationResolverService(undefined, undefined)) as Observable<boolean>
      ).catch((error) => Promise.reject(error))
    ).rejects.toThrow('No valid estimate selected.');
  });

  it('should call loadCostAllocation with the selected estimate id', async () => {
    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => CostAllocationResolverService(undefined, undefined)) as Observable<boolean>
    );

    actions$.next({ type: CloseoutActionTypes.CostAllocationLoaded });
    await resolverPromise;

    expect(closeoutFacade.loadCostAllocation).toHaveBeenCalledWith('test-estimate-123');
  });

  it('should call wbsApi.loadNodes with tree information derived from estimate WBS trees', async () => {
    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => CostAllocationResolverService(undefined, undefined)) as Observable<boolean>
    );

    actions$.next({ type: CloseoutActionTypes.CostAllocationLoaded });
    await resolverPromise;

    expect(wbsApi.loadNodes).toHaveBeenCalledWith([
      { forestId: 'forest-1', treeId: 'tree-1', deletedNodes: true },
      { forestId: 'forest-1', treeId: 'tree-2', deletedNodes: true },
    ]);
  });

  it('should resolve true when CostAllocationLoaded and wbsLoaded$ both emit', async () => {
    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => CostAllocationResolverService(undefined, undefined)) as Observable<boolean>
    );

    actions$.next({ type: CloseoutActionTypes.CostAllocationLoaded });

    await expect(resolverPromise).resolves.toBe(true);
  });

  it('should throw error and log on CostAllocationLoadError action', async () => {
    jest.spyOn(console, 'error').mockImplementation();

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => CostAllocationResolverService(undefined, undefined)) as Observable<boolean>
    );

    const loadError = {
      type: CloseoutActionTypes.CostAllocationLoadError,
      error: { message: 'Cost allocation failed to load' },
    };
    actions$.next(loadError);

    await expect(resolverPromise).rejects.toEqual(loadError);
    expect(console.error).toHaveBeenCalledWith(
      'CostAllocationResolverService: Cost Allocation failed to load',
      loadError
    );
  });

  it('should call loadNodes with empty array when no WBS trees exist in estimate', async () => {
    (hcuiEstimatesApi as any).estimateWbsTreeList = jest.fn().mockReturnValue([]);

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => CostAllocationResolverService(undefined, undefined)) as Observable<boolean>
    );

    actions$.next({ type: CloseoutActionTypes.CostAllocationLoaded });
    await resolverPromise;

    expect(wbsApi.loadNodes).toHaveBeenCalledWith([]);
  });

  it('should complete after the first emitted value (take(1))', async () => {
    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => CostAllocationResolverService(undefined, undefined)) as Observable<boolean>
    );

    actions$.next({ type: CloseoutActionTypes.CostAllocationLoaded });
    actions$.next({ type: CloseoutActionTypes.CostAllocationLoaded });

    await expect(resolverPromise).resolves.toBe(true);
  });

  it('should use customerForestId from wbsApi when constructing tree information', async () => {
    (wbsApi.customerForestId as any as jest.Mock).mockReturnValue('custom-forest-id');

    const resolverPromise = firstValueFrom(
      TestBed.runInInjectionContext(() => CostAllocationResolverService(undefined, undefined)) as Observable<boolean>
    );

    actions$.next({ type: CloseoutActionTypes.CostAllocationLoaded });
    await resolverPromise;

    const loadNodesCall = (wbsApi.loadNodes as jest.Mock).mock.calls[0][0];
    loadNodesCall.forEach((treeInfo: any) => {
      expect(treeInfo.forestId).toBe('custom-forest-id');
    });
  });
});
