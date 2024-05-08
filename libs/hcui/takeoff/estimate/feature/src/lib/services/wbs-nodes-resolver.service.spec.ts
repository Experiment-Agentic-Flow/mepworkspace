import { TestBed } from '@angular/core/testing';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { using } from 'jasmine-test-cases';
import { Observable, of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { WbsNodesResolverService } from './wbs-nodes-resolver.service';

describe('WbsNodesResolverService', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const stateServiceStub: StateService = <any>{
      loadNodes() {},
      get estimateReferenceTrees$() {
        return;
      },
      get customerForest$() {
        return;
      },
      get nodesLoaded$() {
        return;
      },
      get featureEstimateLevelWBS$() {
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

  using
    .cases(
      [
        <any>[{ treeId: 'refTree', forestId: 'refForest', region: 'UK', industry: 'Electrical' }],
        [{ forestId: 'customerForest', treeId: 'refTree', deletedNodes: true }],
        'customerForest'
      ],
      [
        <any>[{ treeId: 'refTree', forestId: 'refForest', region: 'UK', industry: 'Mechanical' }],
        [{ forestId: 'customerForest', treeId: 'refTree', deletedNodes: true }],
        'customerForest',
      ],
      [
        <any>[{ treeId: 'refTree', forestId: 'refForest', region: 'US', industry: 'Mechanical', tier: Tier.Base }],
        [
          { forestId: 'customerForest', treeId: 'refTree', deletedNodes: true },
          { forestId: 'refForest', treeId: 'refTree', deletedNodes: false },
        ],
        'customerForest',
      ],
      [
        <any>[{ treeId: 'refTree', forestId: 'refForest', region: 'US', industry: 'Electrical' }],
        [{ forestId: 'customerForest', treeId: 'refTree', deletedNodes: true }],
        'customerForest',
      ],
      [
        <any>[{ treeId: 'refTree', forestId: 'refForest', region: 'CA', industry: 'Mechanical', tier: Tier.Base }],
        [
          { forestId: 'customerForest', treeId: 'refTree', deletedNodes: true },
          { forestId: 'refForest', treeId: 'refTree', deletedNodes: false },
        ],
        'customerForest',
      ],
      [
        <any>[{ treeId: 'refTree', forestId: 'refForest', region: 'CA', industry: 'Electrical' }],
        [{ forestId: 'customerForest', treeId: 'refTree', deletedNodes: true }],
        'customerForest',
      ]
    )
    .it(
      `should load nodes when estimateReferenceTrees$ and customerForest$ are defined`,
      (estimateReferenceTrees, expectedTreesInformation, customerForest) => {
        const stateService: StateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'customerForest$').and.returnValue(of(customerForest));
        spyOnProperty(stateService, 'estimateReferenceTrees$').and.returnValue(of(estimateReferenceTrees));
        spyOnProperty(stateService, 'featureEstimateLevelWBS$').and.returnValue(of(false));
        spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of([]));
        const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

        const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

        subject.resolve(<any>{}, <any>{});

        expect(spyOnLoadNodes).toHaveBeenCalledWith(expectedTreesInformation);
      }
    );

  it('should emit true when the nodes are loaded successfuly for company level wbs', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(true));
    spyOnProperty(stateService, 'featureEstimateLevelWBS$').and.returnValue(of(false));
    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of([]));

    const estimateReferenceTrees = <any>[
      { treeId: 'refTree', forestId: 'refForest', region: 'UK', industry: 'Mechanical' },
    ];
    spyOnProperty(stateService, 'estimateReferenceTrees$').and.returnValue(of(estimateReferenceTrees));

    const spyOnLoadNodes = spyOn(stateService, 'loadNodes').and.callFake(() => {});

    actions$ = hot('-a', { a: WbsActions.loadNodesSuccess });

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });

  it('should emit true when the nodes are loaded successfuly for estimate level wbs', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(true));
    spyOnProperty(stateService, 'featureEstimateLevelWBS$').and.returnValue(of(true));
    spyOnProperty(stateService, 'estimateReferenceTrees$').and.returnValue(of([]));
    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of([{ id: 'estimateId', treeId: 'estimateTree', name: '', color: ''}]));

    const spyOnLoadNodes = spyOn(stateService, 'loadNodes').and.callFake(() => {});

    actions$ = hot('-a', { a: WbsActions.loadNodesSuccess });

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const expected$ = hot('-(b|)', { b: true });

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });

  it('should emit an error if there is an error when loading the nodes', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of('1244forest'));
    spyOnProperty(stateService, 'nodesLoaded$').and.returnValue(of(true));
    spyOnProperty(stateService, 'featureEstimateLevelWBS$').and.returnValue(of(false));
    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of([]));

    const estimateReferenceTrees = <any>[
      { treeId: 'refTree', forestId: 'refForest', region: 'UK', industry: 'Mechanical' },
    ];
    spyOnProperty(stateService, 'estimateReferenceTrees$').and.returnValue(of(estimateReferenceTrees));

    const spyOnLoadNodes = spyOn(stateService, 'loadNodes').and.callFake(() => {});

    actions$ = hot('a', { a: WbsActions.loadNodesError });

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);
    const expected$ = hot('#', null, WbsActions.loadNodesError);

    expect(subject.resolve(<any>{}, <any>{})).toBeObservable(expected$);
    expect(spyOnLoadNodes).toHaveBeenCalledTimes(1);
  });

  it('should add systemCategoryBase for NA Mechanical Base', () => {
    const customerForest = 'customerForest';
    const treeId = 'refTree';
    const forestId = 'refForest';
    const estimateReferenceTrees = <any>[
      {
        treeId: treeId,
        forestId: forestId,
        region: 'CA',
        industry: 'Mechanical',
        tier: Tier.Base,
      },
      {
        treeId: treeId,
        forestId: forestId,
        region: 'US',
        industry: 'Mechanical',
        tier: Tier.Base,
      },
    ];

    const expectedTreesInformation = [
      {
        forestId: customerForest,
        treeId: treeId,
        deletedNodes: true,
      },
      {
        forestId: customerForest,
        treeId: treeId,
        deletedNodes: true,
      },
      {
        forestId: forestId,
        treeId: treeId,
        deletedNodes: false,
      },
    ];
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of(customerForest));
    spyOnProperty(stateService, 'estimateReferenceTrees$').and.returnValue(of(estimateReferenceTrees));
    spyOnProperty(stateService, 'featureEstimateLevelWBS$').and.returnValue(of(false));
    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of([]));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(spyOnLoadNodes).toHaveBeenCalledWith(expectedTreesInformation);
  });

  it('should add systemCategoryBase for NA Mechanical Pro', () => {
    const customerForest = 'customerForest';
    const treeId = 'refTree';
    const forestId = 'refForest';
    const estimateReferenceTrees = <any>[
      {
        treeId: treeId,
        forestId: forestId,
        region: 'CA',
        industry: 'Mechanical',
        tier: Tier.Pro,
        treeName: 'WorkBreakdown2',
      },
      {
        treeId: treeId,
        forestId: forestId,
        region: 'US',
        industry: 'Mechanical',
        tier: Tier.Pro,
        treeName: 'WorkBreakdown2',
      },
    ];

    const expectedTreesInformation = [
      {
        forestId: customerForest,
        treeId: treeId,
        deletedNodes: true,
      },
      {
        forestId: customerForest,
        treeId: treeId,
        deletedNodes: true,
      },
      {
        forestId: forestId,
        treeId: treeId,
        deletedNodes: false,
      },
    ];
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of(customerForest));
    spyOnProperty(stateService, 'estimateReferenceTrees$').and.returnValue(of(estimateReferenceTrees));
    spyOnProperty(stateService, 'featureEstimateLevelWBS$').and.returnValue(of(false));
    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of([]));

    const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(spyOnLoadNodes).toHaveBeenCalledWith(expectedTreesInformation);
  });

  it('should not load the nodes if the estimateReferenceTrees and customerForest are null', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'customerForest$').and.returnValue(of(null));
    spyOnProperty(stateService, 'estimateReferenceTrees$').and.returnValue(of(null));
    spyOnProperty(stateService, 'featureEstimateLevelWBS$').and.returnValue(of(false));
    spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of([]));
    const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

    const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

    subject.resolve(<any>{}, <any>{});

    expect(spyOnLoadNodes).not.toHaveBeenCalled();
  });

  it('should load the nodes from estimateLevelTrees if companyLevelTrees is empty and featureEstimateLevelWBS is true', () => {
      const stateService: StateService = TestBed.inject(StateService);
      spyOnProperty(stateService, 'customerForest$').and.returnValue(of('customerForest'));
      spyOnProperty(stateService, 'estimateReferenceTrees$').and.returnValue(of([]));
      spyOnProperty(stateService, 'featureEstimateLevelWBS$').and.returnValue(of(true));
      spyOnProperty(stateService, 'estimateWbsTrees$').and.returnValue(of([{ id: 'estimateId', treeId: 'estimateTree', name: '', color: ''}]));
      const spyOnLoadNodes = spyOn(stateService, 'loadNodes');

      const expectedTreesInformation =  [{ forestId: 'customerForest', treeId: 'estimateId', deletedNodes: true }];
      const subject: WbsNodesResolverService = TestBed.inject(WbsNodesResolverService);

      subject.resolve(<any>{}, <any>{});

      expect(spyOnLoadNodes).toHaveBeenCalledWith(expectedTreesInformation);
    }
  );
});
