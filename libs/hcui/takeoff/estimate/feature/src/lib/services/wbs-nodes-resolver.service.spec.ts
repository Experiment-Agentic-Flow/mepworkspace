import { TestBed } from '@angular/core/testing';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { WbsNodesResolverService } from './wbs-nodes-resolver.service';

describe('WbsNodesResolverService', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const stateServiceStub: StateService = <any>{
      loadNodes() {},
      get customerForest$() {
        return;
      },
      get nodesLoaded$() {
        return;
      },
      get estimateWbsTrees$() {
        return;
      }
    };

    TestBed.configureTestingModule({
      providers: [
        WbsNodesResolverService,
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(WbsNodesResolverService);

    expect(subject).toBeTruthy();
  });

  it('should emit true when the nodes are loaded successfuly', () => {
    const stateService: StateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'customerForest$', 'get').mockReturnValue(of('1244forest'));
    jest.spyOn(stateService, 'nodesLoaded$', 'get').mockReturnValue(of(true));
    jest.spyOn(stateService, 'estimateWbsTrees$', 'get').mockReturnValue(of([{ id: 'estimateId', treeId: 'estimateTree', name: '', color: ''}]));

    const spyOnLoadNodes = jest.spyOn(stateService, 'loadNodes').mockImplementation();

    actions$ = hot('-a', { a: WbsActions.loadNodesSuccess });

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });

  it('should emit an error if there is an error when loading the nodes', () => {
    const stateService: StateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'customerForest$', 'get').mockReturnValue(of('1244forest'));
    jest.spyOn(stateService, 'nodesLoaded$', 'get').mockReturnValue(of(true));
    jest.spyOn(stateService, 'estimateWbsTrees$', 'get').mockReturnValue(of([{ id: 'estimateId', treeId: 'estimateTree', name: '', color: ''}]));

    const spyOnLoadNodes = jest.spyOn(stateService, 'loadNodes').mockImplementation();

    actions$ = hot('a', { a: WbsActions.loadNodesError });

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const expected$ = hot('#', null, WbsActions.loadNodesError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });

  it('should not load the nodes if the estimateWbsTrees and customerForest are null', () => {
    const stateService: StateService = TestBed.inject(StateService);
    jest.spyOn(stateService, 'customerForest$', 'get').mockReturnValue(of(null));
    jest.spyOn(stateService, 'estimateWbsTrees$', 'get').mockReturnValue(of(null));
    const spyOnLoadNodes = jest.spyOn(stateService, 'loadNodes');

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(spyOnLoadNodes).not.toHaveBeenCalled();
  });
});
