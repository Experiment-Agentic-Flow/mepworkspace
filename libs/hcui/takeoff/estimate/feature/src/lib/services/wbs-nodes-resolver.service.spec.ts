import { TestBed } from '@angular/core/testing';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { WbsNodesResolverService } from './wbs-nodes-resolver.service';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

describe('WbsNodesResolverService', () => {
  let actions$: Observable<any> = <any>{};
  let wbsApi: HcuiWbsApi;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  const FOREST_ID = '1244forest';

  beforeEach(() => { 
    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      get estimateWbsTreeList$() {
        return of([{ id: 'estimateId', treeId: 'estimateTree', name: '', color: '' }]);
      }, 
    });
    
    wbsApi = MockService(HcuiWbsApi, {
      get customerForestId$() {
        return of(FOREST_ID);
      },
      isForestTreeDataLoaded: jest.fn(),
      loadNodes: jest.fn(),
      get nodesLoaded$() {
        return of(false);
      },
    });

    TestBed.configureTestingModule({
      providers: [
        WbsNodesResolverService,
        { provide: HcuiWbsApi, useValue: wbsApi },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi},
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(WbsNodesResolverService);
    expect(subject).toBeTruthy();
  });

  it('should load nodes if the nodes are not loaded', () => {
    jest.spyOn(wbsApi, 'isForestTreeDataLoaded').mockReturnValue(false);
    jest.spyOn(wbsApi, 'nodesLoaded$', 'get').mockReturnValue(of(true));

    actions$ = of(WbsActions.loadNodesSuccess);

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    let result;
    subject.resolve(<any>{}, <any>{}).subscribe((val) => {
      result = val;
    });

    expect(wbsApi.isForestTreeDataLoaded).toHaveBeenCalledTimes(1);
    expect(wbsApi.isForestTreeDataLoaded).toHaveBeenCalledWith(FOREST_ID, ['estimateId']);
    expect(wbsApi.loadNodes).toHaveBeenCalledTimes(1);
    expect(wbsApi.loadNodes).toHaveBeenCalledWith([
      { forestId: FOREST_ID, treeId: 'estimateId', deletedNodes: true },
    ]);
    expect(result).toBe(true);
  });

  it('should not load nodes if the nodes are already loaded', () => {
    jest.spyOn(wbsApi, 'isForestTreeDataLoaded').mockReturnValue(true);

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const result = subject.resolve(<any>{}, <any>{});
    let resultValue;
    result.subscribe((value) => {
      resultValue = value;
    });

    expect(wbsApi.isForestTreeDataLoaded).toHaveBeenCalledTimes(1);
    expect(wbsApi.isForestTreeDataLoaded).toHaveBeenCalledWith(FOREST_ID, ['estimateId']);
    expect(wbsApi.loadNodes).not.toHaveBeenCalled();
    expect(resultValue).toBe(true);
  });

  it('should not load the nodes if customerForest is null', () => {
    jest.spyOn(wbsApi, 'customerForestId$', 'get').mockReturnValue(of(null));

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(wbsApi.loadNodes).not.toHaveBeenCalled();
  });

  it('should emit an error if there is an error when loading the nodes', (done) => {
    jest.spyOn(wbsApi, 'isForestTreeDataLoaded').mockReturnValue(false);
    actions$ = of(WbsActions.loadNodesError());

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

    subject.resolve(<any>{}, <any>{}).subscribe({
      next: () => {
        done.fail('Expected error but got success result');
      },
      error: (error) => {
        expect(error).toBeDefined();
        expect(wbsApi.loadNodes).toHaveBeenCalledTimes(1);
        done();
      },
    });
  });
});
