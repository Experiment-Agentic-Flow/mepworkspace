import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { StateService } from '../application-services/state.service';
import { WbsNodesResolverService } from './wbs-nodes-resolver.service';
import { using } from 'jasmine-test-cases';

describe('WbsNodesResolverService', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const stateServiceStub: StateService = <any>{
      loadNodes() {},
      get featureWBS$() {
        return;
      },
      get regionIndustryReferenceTree$() {
        return;
      },
      get customerForest$() {
        return;
      },
      get nodesLoaded$() {
        return;
      },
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

  using
    .cases(
      [
        <any>{ treeId: 'refTree', forestId: 'refForest', region: 'UK', industry: 'Electrical' },
        [{ forestId: 'customerForest', treeId: 'refTree', deletedNodes: true }],
        'customerForest',
      ],
      [
        <any>{ treeId: 'refTree', forestId: 'refForest', region: 'UK', industry: 'Mechanical' },
        [{ forestId: 'customerForest', treeId: 'refTree', deletedNodes: true }],
        'customerForest',
      ],
      [
        <any>{ treeId: 'refTree', forestId: 'refForest', region: 'US', industry: 'Mechanical' },
        [
          { forestId: 'customerForest', treeId: 'refTree', deletedNodes: true },
          { forestId: 'refForest', treeId: 'refTree', deletedNodes: false },
        ],
        'customerForest',
      ],
      [
        <any>{ treeId: 'refTree', forestId: 'refForest', region: 'US', industry: 'Electrical' },
        [{ forestId: 'customerForest', treeId: 'refTree', deletedNodes: true }],
        'customerForest',
      ],
      [
        <any>{ treeId: 'refTree', forestId: 'refForest', region: 'CA', industry: 'Mechanical' },
        [
          { forestId: 'customerForest', treeId: 'refTree', deletedNodes: true },
          { forestId: 'refForest', treeId: 'refTree', deletedNodes: false },
        ],
        'customerForest',
      ],
      [
        <any>{ treeId: 'refTree', forestId: 'refForest', region: 'CA', industry: 'Electrical' },
        [{ forestId: 'customerForest', treeId: 'refTree', deletedNodes: true }],
        'customerForest',
      ]
    )
    .it(
      'should load nodes when featureWBS$ is true and regionIndustryReferenceTree$ and customerForest$ are defined',
      (regionIndustryReferenceTree, expectedTreesInformation, customerForest) => {
        const stateService: StateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
        spyOnProperty(stateService, 'customerForest$').and.returnValue(of(customerForest));
        spyOnProperty(stateService, 'regionIndustryReferenceTree$').and.returnValue(of(regionIndustryReferenceTree));
        const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

        const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

        subject.resolve(<any>{}, <any>{});

        expect(spyOnLoadNodes).toHaveBeenCalledWith(expectedTreesInformation);
      }
    );

  it('should not load nodes when featureWBS$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(false));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'regionIndustryReferenceTree$').and.returnValue(of(<any>{ treeId: '1244tree' }));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(spyOnLoadNodes).toHaveBeenCalledTimes(0);
  });

  it('should emit true when the nodes are loaded successfuly', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'regionIndustryReferenceTree$').and.returnValue(of(<any>{ treeId: '1244tree' }));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(true));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes').and.callFake(() => {});

    actions$ = hot('-a', { a: WbsActions.loadNodesSuccess });

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });

  it('should emit true when wbsFeatureFlagNotRequired$ emits value', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(hot('-a', { a: false }));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of(undefined));
    spyOnProperty(stateService, 'regionIndustryReferenceTree$').and.returnValue(of(<any>{ treeId: undefined }));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(undefined));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

    actions$ = hot('c', { c: WbsActions.loadNodesSuccess });

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).not.toHaveBeenCalled();
  });

  it('should emit an error if there is an error when loading the nodes', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'featureWBS$').and.returnValue(of(true));
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'regionIndustryReferenceTree$').and.returnValue(of(<any>{ treeId: '1244tree' }));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(true));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes').and.callFake(() => {});

    actions$ = hot('a', { a: WbsActions.loadNodesError });

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const expected$ = hot('#', null, WbsActions.loadNodesError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });
});
