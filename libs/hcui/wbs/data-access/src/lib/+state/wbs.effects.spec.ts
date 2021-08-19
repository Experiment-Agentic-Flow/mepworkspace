import { WbsConfig } from './../config/wbsConfig';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { WbsEffects } from './wbs.effects';
import { cold, hot } from 'jasmine-marbles';
import * as WbsActions from './wbs.actions';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import * as TC from 'trimble-connect-sdk';
import { WbsService } from '../services/wbs.service';
import { WbsReferenceData } from '../models/wbsReferenceData';
import {
  DiscriminatorIndustry,
  EstimationSettings,
  Region,
  Tier,
  WbsNode,
  WbsTreeFilter,
} from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from './wbs.facade';
import { WbsStateService } from '../application-services/wbs-state.service';
import { ListNodesResponse, ListTreesResponse, NodeResponse, OrgChangesetResponseInline } from 'trimble-connect-sdk';
import { using } from 'jasmine-test-cases';
import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoService } from '@ngneat/transloco';

describe('WbsEffects', () => {
  let actions$: Observable<any>;
  let effects: WbsEffects;
  let organizerServiceStub: WbsOrganizerService = <any>{
    createCustomerForest() {},
    listNodesWithRetry() {},
    createNode() {},
    createTreeWithRetry() {},
    listTrees() {},
    bulkUpdateNodes() {},
  };

  const wbsConfig: WbsConfig = <any>{
    organizerURI: 'https://org-test.uri.com/v1/',
    environmentType: 'test',
  };

  const logsFacadeStub = <any>{
    saveLog() {},
  };

  let wbsServiceStub: WbsService = <any>{
    loadReferenceData() {},
  };

  const wbsFacade: WbsFacade = <any>{
    getWbsReferenceData() {
      return of();
    },
    getRegionalWbsReferenceDataByTier() {
      return of();
    },
    get customerForestId$() {
      return EMPTY;
    },
    get additionalTreesToCreate$() {
      return EMPTY;
    },
    get defaultNodeCopies$() {
      return EMPTY;
    },
    get activeWbsNodes$() {
      return EMPTY;
    },
  };

  const wbsStateService: WbsStateService = <any>{
    get companySettings$() {
      return EMPTY;
    },
    estimateRegion$: EMPTY,
    estimateIndustry$: EMPTY,
    get featureProWBS$() {
      return of(false);
    },
    get featureProFixedWBS$() {
      return of(false);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TranslocoTestingModule],
      providers: [
        WbsEffects,
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: WbsOrganizerService, useFactory: () => organizerServiceStub },
        { provide: WbsConfig, useFactory: () => wbsConfig },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: WbsFacade, useFactory: () => wbsFacade },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(WbsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createCustomerForest$', () => {
    it('should call createCustomerForest() method and dispatch createCustomerForestWbsSuccess action with wbsTreeResponse and additionalTreesToCreate when service result is Ok', () => {
      const organizerServiceStub = TestBed.inject(WbsOrganizerService);
      const treeResponse: WbsTreeResponse = <any>{
        forestId: 'testForestId',
      };
      const serviceResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(organizerServiceStub, 'createCustomerForest').and.returnValue(of(serviceResponse));

      const firstTree = { treeId: 'testTree1', treeName: 'Tree 1' };
      const secondTree = { treeId: 'testTree2', treeName: 'Tree 2' };
      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: 'testForestId',
          referenceTreeIdNameList: [firstTree, secondTree],
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createCustomerForest$).toBeObservable(
        hot('(a)', {
          a: WbsActions.createCustomerForestWbsSuccess({
            wbsTreeResponse: treeResponse,
            additionalTreesToCreate: [secondTree],
          }),
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch wbsSetupError action when response.ok is false ', () => {
      actions$ = of(
        WbsActions.createCustomerWbsForest({
          customerId: 'testForestId',
          referenceTreeIdNameList: [{ treeId: '1', treeName: 'tree' }],
        })
      );
      organizerServiceStub = TestBed.inject(WbsOrganizerService);

      const treeResponse: WbsTreeResponse = <any>{
        forestId: 'testForestId',
      };
      const serviceResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: false, status: 404, statusText: 'Not found' },
      };
      const serviceSpy = spyOn(organizerServiceStub, 'createCustomerForest').and.returnValue(of(serviceResponse));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to create customer Work Breakdown repository. Status: 404';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError, error: 'Not found' };

      effects = TestBed.inject(WbsEffects);

      const result = [];
      effects.createCustomerForest$.subscribe((res) => {
        result.push(res);
      });

      expect(result[0]).toEqual(WbsActions.wbsSetupError(payloadError));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch wbsSetupError action when there is an error from WbsOrganizerService', () => {
      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: 'testForestId',
          referenceTreeIdNameList: [{ treeId: '1', treeName: 'tree' }],
        }),
      });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to create customer Work Breakdown repository.';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const organizerServiceStub = TestBed.inject(WbsOrganizerService);

      spyOn(organizerServiceStub, 'createCustomerForest').and.returnValue(cold('#', {}, 'error'));

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createCustomerForest$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });

    it('should return checkAndCreateCustomerWbsForest action when there is an error with retry on true', () => {
      const customerId = 'test_custId';
      const referenceTreeIdNameList = [{ treeId: '1', treeName: 'tree' }];
      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      spyOn(wbsOrganizerService, 'createCustomerForest').and.returnValue(cold('#', {}, { retry: true }));

      effects = TestBed.inject(WbsEffects);

      expect(effects.createCustomerForest$).toBeObservable(
        hot('a', {
          a: WbsActions.checkAndCreateCustomerWbsForest({
            customerId: customerId,
            referenceTreeIdNameList: referenceTreeIdNameList,
          }),
        })
      );
    });
  });

  describe('wbsSetupError$', () => {
    using
      .cases([{ message: 'error message', error: { message: 'error-stack' } }], [{ message: 'error message' }])
      .it(
        'should redirect to /apiError and call saveLog() when wbsSetupError action is dispatched ',
        (payloadError) => {
          const router = TestBed.inject(Router);
          const routerSpy = spyOn(router, 'navigate');

          const logsFacade = TestBed.inject(LogsFacade);
          const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

          actions$ = hot('a', { a: WbsActions.wbsSetupError(payloadError) });

          effects = TestBed.inject(WbsEffects);

          expect(effects.wbsSetupError$).toBeObservable(actions$);
          expect(routerSpy).toHaveBeenCalledWith(['apiError']);
          expect(logsFacadeSpy).toHaveBeenCalledWith(
            `${payloadError.message}: ${payloadError.error?.message}`,
            'error'
          );
        }
      );
  });

  describe('loadReferenceData$', () => {
    it('should return wbsReferenceDataSuccess action', fakeAsync(() => {
      actions$ = of(WbsActions.loadWbsReferenceData());
      wbsServiceStub = TestBed.inject(WbsService);

      const wbsReferenceDataResponse: WbsReferenceData[] = [
        {
          forestId: 'testForestId',
          id: 'testId',
          industry: DiscriminatorIndustry.Electrical,
          region: 'US',
          treeId: 'testTreeId',
          treeName: 'testTreeName',
          tier: Tier.Base,
          color: 'blue',
        },
      ];

      const serviceSpy = spyOn(wbsServiceStub, 'loadReferenceData').and.returnValue(of(wbsReferenceDataResponse));

      effects = TestBed.inject(WbsEffects);

      const result = [];
      effects.loadReferenceData$.subscribe((response) => {
        result.push(response);
      });
      tick();

      expect(result[0]).toEqual(WbsActions.loadWbsReferenceDataSuccess(wbsReferenceDataResponse));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch wbsError action when there is an error from WbsService', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceData() });
      wbsServiceStub = TestBed.inject(WbsService);

      const serviceSpy = spyOn(wbsServiceStub, 'loadReferenceData').and.returnValue(cold('#', {}, 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to load Work Breakdown data';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadReferenceData$).toBeObservable(cold('a', { a: WbsActions.wbsSetupError(payloadError) }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('checkforCustomerWbsForest$', () => {
    it('should dispatch [Wbs] Check And Create Customer Wbs Forest on checkforCustomerWbsForest action when wbsForestId is null', () => {
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(<any>{ tenant: '12345678' }));
      const referenceTree = { treeId: '12', treeName: 'tree' };

      actions$ = hot('a', { a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: [referenceTree] }) });

      const subject: WbsEffects = TestBed.inject(WbsEffects);

      expect(subject.checkForCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.checkAndCreateCustomerWbsForest({
            customerId: '12345678',
            referenceTreeIdNameList: [referenceTree],
          }),
        })
      );
    });

    it('should dispatch [Wbs] Customer Has Wbs Forest on checkforCustomerWbsForest action when wbsForestId is not null ', () => {
      const estimationSettings: EstimationSettings = {
        wbsForestId: 'forestID',
      };
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ estimationSettings: estimationSettings })
      );
      const referenceTree = { treeId: '12', treeName: 'tree' };

      actions$ = hot('a', { a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: [referenceTree] }) });

      const subject: WbsEffects = TestBed.inject(WbsEffects);

      expect(subject.checkForCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.setCustomerForest({
            forestId: estimationSettings.wbsForestId,
            referenceTreeIdNameList: [referenceTree],
          }),
        })
      );
    });
  });

  describe('loadReferenceDataSuccess$', () => {
    it('should return checkforCustomerWbsForest action when a reference data wbs is defined', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      const region = 'US';
      const industry = DiscriminatorIndustry.Electrical;
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ industry: industry, region: region })
      );

      const wbsFacade = TestBed.inject(WbsFacade);
      const wbsReferenceDataList: WbsReferenceData[] = [
        {
          forestId: 'testForestId',
          id: 'testId',
          industry: industry,
          region: region,
          treeId: 'testTreeId',
          treeName: 'testTreeName',
          tier: Tier.Pro,
          color: 'red',
        },
      ];
      const selectorSpy = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(
        of(wbsReferenceDataList)
      );

      effects = TestBed.inject(WbsEffects);

      const expectedReferenceTreeIdNameList = wbsReferenceDataList.map<{ treeId: string; treeName: string }>((wbs) => {
        return { treeId: wbs.treeId, treeName: wbs.treeName };
      });

      expect(effects.loadReferenceDataSuccess$).toBeObservable(
        hot('a', {
          a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: expectedReferenceTreeIdNameList }),
        })
      );
      expect(selectorSpy).toHaveBeenCalledTimes(1);
    });

    it('should return wbsError action when a reference data wbs is not defined', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ industry: 'Electrical', region: 'UK' })
      );

      const wbsFacade = TestBed.inject(WbsFacade);
      const selectorSpy = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(of(null));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to setup Work Breakdown data';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError };

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadReferenceDataSuccess$).toBeObservable(
        cold('a', { a: WbsActions.wbsSetupError(payloadError) })
      );
      expect(selectorSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getRegionalWbsReferenceDataByTier with the Tier.Pro when both featureProWBS and featureProFixedWBS are true', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      const region = 'US';
      const industry = DiscriminatorIndustry.Electrical;
      const tier = Tier.Pro;
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ industry: industry, region: region })
      );
      spyOnProperty(wbsStateService, 'featureProWBS$').and.returnValue(of(true));
      spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(true));
      const wbsFacade = TestBed.inject(WbsFacade);
      const wbsReferenceDataList: WbsReferenceData[] = [
        {
          forestId: 'testForestId',
          id: 'testId',
          industry: industry,
          region: region,
          treeId: 'testTreeId',
          treeName: 'testTreeName',
          tier: tier,
          color: 'red',
        },
      ];
      const selectorSpy = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(
        of(wbsReferenceDataList)
      );

      effects = TestBed.inject(WbsEffects);

      const expectedReferenceTreeIdNameList = wbsReferenceDataList.map<{ treeId: string; treeName: string }>((wbs) => {
        return { treeId: wbs.treeId, treeName: wbs.treeName };
      });

      expect(effects.loadReferenceDataSuccess$).toBeObservable(
        hot('a', {
          a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: expectedReferenceTreeIdNameList }),
        })
      );
      expect(selectorSpy).toHaveBeenCalledWith(region, tier);
    });

    using
      .cases([false, false], [true, false], [false, true])
      .it(
        'should call getRegionalWbsReferenceDataByTier with the Tier.Base when one or both featureProWBS and featureProFixedWBS are false',
        (featureProWBS, featureProFixedWBS) => {
          actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

          const wbsStateService = TestBed.inject(WbsStateService);
          const region = 'US';
          const industry = DiscriminatorIndustry.Electrical;
          const tier = Tier.Base;
          spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
            of(<any>{ industry: industry, region: region })
          );
          spyOnProperty(wbsStateService, 'featureProWBS$').and.returnValue(of(featureProWBS));
          spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(featureProFixedWBS));
          const wbsFacade = TestBed.inject(WbsFacade);
          const wbsReferenceDataList: WbsReferenceData[] = [
            {
              forestId: 'testForestId',
              id: 'testId',
              industry: industry,
              region: region,
              treeId: 'testTreeId',
              treeName: 'testTreeName',
              tier: tier,
              color: 'red',
            },
          ];
          const selectorSpy = spyOn(wbsFacade, 'getRegionalWbsReferenceDataByTier').and.returnValue(
            of(wbsReferenceDataList)
          );

          effects = TestBed.inject(WbsEffects);

          const expectedReferenceTreeIdNameList = wbsReferenceDataList.map<{ treeId: string; treeName: string }>(
            (wbs) => {
              return { treeId: wbs.treeId, treeName: wbs.treeName };
            }
          );

          expect(effects.loadReferenceDataSuccess$).toBeObservable(
            hot('a', {
              a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: expectedReferenceTreeIdNameList }),
            })
          );
          expect(selectorSpy).toHaveBeenCalledWith(region, tier);
        }
      );
  });

  describe('loadNodes$', () => {
    it('should return loadNodesSuccess action with the nodes payload', () => {
      const forestId = 'testForest';
      const treeId = 'testtreeId';
      const expectedPayload = [{ forestId: forestId, treeId: treeId, deletedNodes: true }];

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const nodes = [
        <any>{
          forestId: forestId,
          treeId: treeId,
          name: 'testNodeName',
          id: 'testNodeId',
          deleted: undefined,
        },
        <any>{
          forestId: forestId,
          treeId: treeId,
          name: 'testNodeName',
          id: 'testNodeId',
          deleted: true,
          metadata: { isDefaultNodeCopy: true },
        },
      ];
      const serviceResponse: TC.ServiceResponse<ListNodesResponse> = <any>{
        data: { items: nodes },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const listNodesSpy = spyOn(wbsOrganizerService, 'listNodesWithRetry').and.returnValue(of(serviceResponse));

      effects = TestBed.inject(WbsEffects);
      const expectedNodes: WbsNode[] = [
        {
          forestId: nodes[0].forestId,
          treeId: nodes[0].treeId,
          nodeName: nodes[0].name,
          id: nodes[0].id,
          deleted: undefined,
          isDefaultNodeCopy: false,
        },
        {
          forestId: nodes[1].forestId,
          treeId: nodes[1].treeId,
          nodeName: nodes[1].name,
          id: nodes[1].id,
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      expect(effects.loadNodes$).toBeObservable(
        hot('a', { a: WbsActions.loadNodesSuccess({ payload: expectedNodes }) })
      );
      expect(listNodesSpy).toHaveBeenCalledTimes(1);
    });

    it('should return loadNodesError action when there is an error on load nodes', () => {
      const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: false }];

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      spyOn(wbsOrganizerService, 'listNodesWithRetry').and.returnValue(cold('#', {}, 'error'));

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadNodes$).toBeObservable(hot('a', { a: WbsActions.loadNodesError() }));
    });

    it('should return loadNodes action when there is an error with retry on true', () => {
      const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: false }];
      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      spyOn(wbsOrganizerService, 'listNodesWithRetry').and.returnValue(cold('#', {}, { retry: true }));

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadNodes$).toBeObservable(
        hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) })
      );
    });
  });

  describe('prepareNodeCreation$', () => {
    it('should return a createNode action with the node payload when wbsReference data is found', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const wbsReferenceData: WbsReferenceData = {
        forestId: 'forestId123',
        id: 'testId',
        industry: DiscriminatorIndustry.Mechanical,
        region: 'US',
        treeId: 'treeId123',
        treeName: 'treeName',
        tier: Tier.Pro,
        color: 'red',
      };
      const selectorSpy = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

      const estimationSettings: EstimationSettings = {
        wbsForestId: 'forestId99',
      };
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ estimationSettings: estimationSettings })
      );
      wbsStateService.estimateIndustry$ = of(DiscriminatorIndustry.Mechanical);
      wbsStateService.estimateRegion$ = of('US');

      const expectedNode: WbsNode = {
        forestId: estimationSettings.wbsForestId,
        treeId: wbsReferenceData.treeId,
        id: null,
        nodeName: 'nodeName',
        deleted: false,
      };
      actions$ = hot('a', { a: WbsActions.prepareNodeCreation({ nodeName: expectedNode.nodeName }) });

      effects = TestBed.inject(WbsEffects);

      expect(effects.prepareNodeCreation$).toBeObservable(
        hot('a', { a: WbsActions.createNode({ node: expectedNode }) })
      );
      expect(selectorSpy).toHaveBeenCalledTimes(1);
    });

    it('should throw an Error when wbsReference data is not found', () => {
      const wbsFacade = TestBed.inject(WbsFacade);
      const selectorSpy = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(null));
      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      const estimationSettings: EstimationSettings = {
        wbsForestId: 'forestId99',
      };
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ estimationSettings: estimationSettings })
      );
      const industry = DiscriminatorIndustry.Mechanical;
      const region: Region = 'US';
      wbsStateService.estimateIndustry$ = of(industry);
      wbsStateService.estimateRegion$ = of('US');

      actions$ = hot('a', { a: WbsActions.prepareNodeCreation({ nodeName: 'nodeName' }) });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = `Reference data not found for region=${region} and industry=${industry}`;
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);
      expect(effects.prepareNodeCreation$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));
      expect(selectorSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith(fakeError, 'error');
    });

    it('should call getWbsReferenceData with Tier.Pro and WorkBreakdown4 tree name when both featureProWBS and featureProFixedWBS are true', () => {
      const industry = DiscriminatorIndustry.Mechanical;
      const region = 'US';
      const estimationSettings: EstimationSettings = {
        wbsForestId: 'forestId99',
      };
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ estimationSettings: estimationSettings })
      );
      wbsStateService.estimateIndustry$ = of(industry);
      wbsStateService.estimateRegion$ = of(region);
      spyOnProperty(wbsStateService, 'featureProWBS$').and.returnValue(of(true));
      spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(true));

      const wbsFacade = TestBed.inject(WbsFacade);
      const tier = Tier.Pro;
      const treeName = 'WorkBreakdown4';
      const wbsReferenceData: WbsReferenceData = {
        forestId: 'forestId123',
        id: 'testId',
        industry: industry,
        region: region,
        treeId: 'treeId123',
        treeName: treeName,
        tier: tier,
        color: 'red',
      };
      const selectorSpy = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

      const expectedNode: WbsNode = {
        forestId: estimationSettings.wbsForestId,
        treeId: wbsReferenceData.treeId,
        id: null,
        nodeName: 'nodeName',
        deleted: false,
      };
      actions$ = hot('a', { a: WbsActions.prepareNodeCreation({ nodeName: expectedNode.nodeName }) });

      effects = TestBed.inject(WbsEffects);

      expect(effects.prepareNodeCreation$).toBeObservable(
        hot('a', { a: WbsActions.createNode({ node: expectedNode }) })
      );

      const expectedWbsTreeFilter: WbsTreeFilter = {
        region: region,
        industry: industry,
        tier: tier,
        treeName: treeName,
      };
      expect(selectorSpy).toHaveBeenCalledWith(expectedWbsTreeFilter);
    });

    using
      .cases([false, false], [true, false], [false, true])
      .it(
        'should call getWbsReferenceData with Tier.Base and Work Breakdown tree name when one or both featureProWBS and featureProFixedWBS are false',
        (featureProWBS, featureProFixedWBS) => {
          const industry = DiscriminatorIndustry.Mechanical;
          const region = 'US';
          const estimationSettings: EstimationSettings = {
            wbsForestId: 'forestId99',
          };
          const wbsStateService = TestBed.inject(WbsStateService);
          spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
            of(<any>{ estimationSettings: estimationSettings })
          );
          wbsStateService.estimateIndustry$ = of(industry);
          wbsStateService.estimateRegion$ = of(region);
          spyOnProperty(wbsStateService, 'featureProWBS$').and.returnValue(of(featureProWBS));
          spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(featureProFixedWBS));

          const wbsFacade = TestBed.inject(WbsFacade);
          const tier = Tier.Base;
          const treeName = 'Work Breakdown';
          const wbsReferenceData: WbsReferenceData = {
            forestId: 'forestId123',
            id: 'testId',
            industry: industry,
            region: region,
            treeId: 'treeId123',
            treeName: treeName,
            tier: tier,
            color: 'red',
          };
          const selectorSpy = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

          const expectedNode: WbsNode = {
            forestId: estimationSettings.wbsForestId,
            treeId: wbsReferenceData.treeId,
            id: null,
            nodeName: 'nodeName',
            deleted: false,
          };
          actions$ = hot('a', { a: WbsActions.prepareNodeCreation({ nodeName: expectedNode.nodeName }) });

          effects = TestBed.inject(WbsEffects);

          expect(effects.prepareNodeCreation$).toBeObservable(
            hot('a', { a: WbsActions.createNode({ node: expectedNode }) })
          );

          const expectedWbsTreeFilter: WbsTreeFilter = {
            region: region,
            industry: industry,
            tier: tier,
            treeName: treeName,
          };
          expect(selectorSpy).toHaveBeenCalledWith(expectedWbsTreeFilter);
        }
      );
  });

  describe('createNode$', () => {
    using
      .cases([false], [undefined])
      .it('should return createNodeSuccess action with the node payload when result response is OK', (isDeleted) => {
        const wbsNode: WbsNode = <WbsNode>{
          forestId: 'forestId',
          treeId: 'treeId',
          id: null,
          nodeName: 'nodeName',
          deleted: false,
        };
        const nodeId = '1235-5467';
        const serviceResponse: TC.ServiceResponse<NodeResponse> = <any>{
          data: {
            forestId: wbsNode.forestId,
            treeId: wbsNode.treeId,
            name: wbsNode.nodeName,
            id: nodeId,
            deleted: isDeleted,
          },
          response: <any>{ ok: true, status: 200, statusText: 'OK' },
        };

        const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
        const createNodeSpy = spyOn(wbsOrganizerService, 'createNode').and.returnValue(of(serviceResponse));

        actions$ = hot('a', { a: WbsActions.createNode({ node: wbsNode }) });

        effects = TestBed.inject(WbsEffects);

        const expectedNode = wbsNode;
        expectedNode.id = nodeId;

        expect(effects.createNode$).toBeObservable(
          hot('a', { a: WbsActions.createNodeSuccess({ node: expectedNode }) })
        );

        expect(createNodeSpy).toHaveBeenCalledTimes(1);
      });

    it('should throw an Error when service response is not OK', () => {
      const serviceResponse: TC.ServiceResponse<NodeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const createNodeSpy = spyOn(wbsOrganizerService, 'createNode').and.returnValue(of(serviceResponse));
      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      actions$ = hot('a', { a: WbsActions.createNode({ node: <any>{} }) });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = `Failed to create Work Breakdown value ${serviceResponse.response.status} ${serviceResponse.response.statusText}`;
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.createNode$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(createNodeSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith(fakeError, 'error');
    });
  });

  it('should return checkExistingCustomerTrees action with forestId and referenceTreeIdNameList on setCustomerForest', () => {
    const referenceTree = { treeId: '1', treeName: 'tree' };
    actions$ = hot('a', {
      a: WbsActions.setCustomerForest({ forestId: 'forestId', referenceTreeIdNameList: [referenceTree] }),
    });

    const effects = TestBed.inject(WbsEffects);

    expect(effects.checkExistingCustomerTrees$).toBeObservable(
      hot('a', {
        a: WbsActions.checkExistingCustomerTrees({ forestId: 'forestId', referenceTreeIdNameList: [referenceTree] }),
      })
    );
  });

  describe('setOrCreateCustomerTrees$', () => {
    it('should return a setCustomerTrees action with the customerTrees when all the reference trees exist on checkExistingCustomerTrees', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );

      const organizerServiceStub = TestBed.inject(WbsOrganizerService);
      const referenceTree = { treeId: '1', treeName: 'testTree1' };
      const treeResponse: ListTreesResponse = <any>{
        items: [
          <any>{
            id: referenceTree.treeId,
          },
        ],
      };
      const serviceResponse: TC.ServiceResponse<ListTreesResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(organizerServiceStub, 'listTrees').and.returnValue(of(serviceResponse));

      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({ forestId: 'forestId', referenceTreeIdNameList: [referenceTree] }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: WbsActions.setCustomerTrees({ customerTrees: treeResponse.items }) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a createAdditionalTreesForForest action with the trees to create and forest when reference trees do not exist on checkExistingCustomerTrees', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      const customerId = 'test_customerId';
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{
          tenant: customerId,
        })
      );

      const organizerServiceStub = TestBed.inject(WbsOrganizerService);
      const referenceTree = { treeId: 'testTree1', treeName: 'Tree 1' };
      const treeResponse: ListTreesResponse = <any>{
        items: [
          <any>{
            id: referenceTree.treeId,
          },
        ],
      };
      const serviceResponse: TC.ServiceResponse<ListTreesResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(organizerServiceStub, 'listTrees').and.returnValue(of(serviceResponse));

      const referenceTreeToCreate = { treeId: 'testTree2', treeName: 'Tree 2' };
      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({
          forestId: 'forestId',
          referenceTreeIdNameList: [referenceTree, referenceTreeToCreate],
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', {
          a: WbsActions.createAdditionalTreesForForest({
            forestId: 'forestId',
            referenceTreeIdNameList: [referenceTreeToCreate],
            customerId: customerId,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return wbsSetupError when there is an error from connect service on list trees', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );

      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({
          forestId: 'forestId',
          referenceTreeIdNameList: [{ treeId: '1', treeName: 'tree' }],
        }),
      });

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      spyOn(wbsOrganizerService, 'listTrees').and.returnValue(cold('#', {}, 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to list Work Breakdown categories';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });
  });

  describe('createAdditionalTreesForForest$', () => {
    it('should return a createAdditionalTreesForForestSuccess action with the trees that were created', () => {
      const organizerServiceStub = TestBed.inject(WbsOrganizerService);
      const referenceTrees = [
        { treeId: 'testTree1', treeName: 'Tree 1' },
        { treeId: 'testTree2', treeName: 'Tree 2' },
      ];
      const firstTreeResponse: WbsTreeResponse = <any>{
        id: referenceTrees[0].treeId,
      };

      const secondTreeResponse: WbsTreeResponse = <any>{
        id: referenceTrees[1].treeId,
      };

      const firstServiceResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
        data: firstTreeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const secondServiceResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
        data: secondTreeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      const serviceSpy = spyOn(organizerServiceStub, 'createTreeWithRetry').and.returnValues(
        of(firstServiceResponse),
        of(secondServiceResponse)
      );

      actions$ = hot('a', {
        a: WbsActions.createAdditionalTreesForForest({
          forestId: 'forestId',
          referenceTreeIdNameList: referenceTrees,
          customerId: 'test_customerId',
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createAdditionalTreesForForest$).toBeObservable(
        hot('a', {
          a: WbsActions.createAdditionalTreesForForestSuccess({
            customerTrees: [firstTreeResponse, secondTreeResponse],
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(referenceTrees.length);
    });

    it('should return wbsSetupError when there is an error from connect service on create tree', () => {
      actions$ = hot('a', {
        a: WbsActions.createAdditionalTreesForForest({
          forestId: 'forestId',
          referenceTreeIdNameList: [{ treeId: 'testTree1', treeName: 'Tree 1' }],
          customerId: 'test_customerId',
        }),
      });

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      spyOn(wbsOrganizerService, 'createTreeWithRetry').and.returnValue(cold('#', {}, 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to create additional Work Breakdown categories';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createAdditionalTreesForForest$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });

    it('should return checkExistingCustomerTrees action when there is an error with retry on true', () => {
      const forestId = 'forestId';
      const referenceTreeIdNameList = [{ treeId: 'testTree1', treeName: 'Tree 1' }];
      actions$ = hot('a', {
        a: WbsActions.createAdditionalTreesForForest({
          forestId: forestId,
          referenceTreeIdNameList: referenceTreeIdNameList,
          customerId: 'test_customerId',
        }),
      });

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      spyOn(wbsOrganizerService, 'createTreeWithRetry').and.returnValue(cold('#', {}, { retry: true }));

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createAdditionalTreesForForest$).toBeObservable(
        hot('a', {
          a: WbsActions.checkExistingCustomerTrees({
            forestId: forestId,
            referenceTreeIdNameList: referenceTreeIdNameList,
          }),
        })
      );
    });
  });

  describe('checkAdditionalTreesForForest$', () => {
    it('should return createAdditionalTreesForForest action when there are additional trees to create on checkAdditionalTreesForForest payload', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      const customerId = 'test_customerId';
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{
          tenant: customerId,
        })
      );

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const forestId = 'forestId';
      const additionalTrees = [{ treeId: 'testTree1', treeName: 'Tree 1' }];
      spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(forestId));
      spyOnProperty(wbsFacade, 'additionalTreesToCreate$').and.returnValue(of(additionalTrees));
      actions$ = hot('a', {
        a: WbsActions.checkAdditionalTreesForForest(),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAdditionalTreesForForest$).toBeObservable(
        hot('a', {
          a: WbsActions.createAdditionalTreesForForest({
            forestId: forestId,
            referenceTreeIdNameList: additionalTrees,
            customerId: customerId,
          }),
        })
      );
    });

    using
      .cases([[]], [null])
      .it(
        'should return additionalTreesForForestChecked action when there are no additional trees to create on checkAdditionalTreesForForest payload',
        (additionalTrees) => {
          const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
          spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
            of(<any>{
              tenant: 'test_customerId',
            })
          );

          const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
          const forestId = 'forestId';
          spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(forestId));
          spyOnProperty(wbsFacade, 'additionalTreesToCreate$').and.returnValue(of(additionalTrees));
          actions$ = hot('a', {
            a: WbsActions.checkAdditionalTreesForForest(),
          });

          const effects = TestBed.inject(WbsEffects);

          expect(effects.checkAdditionalTreesForForest$).toBeObservable(
            hot('a', { a: WbsActions.additionalTreesForForestChecked() })
          );
        }
      );
  });

  describe('checkAndCreateCustomerWbsForest$', () => {
    it('should return updateWbsForestAndTrees action when trees are available for the customer forest', () => {
      const organizerServiceStub = TestBed.inject(WbsOrganizerService);
      const referenceTree1 = { treeId: 'testTree1', treeName: 'Tree 1' };
      const referenceTree2 = { treeId: 'testTree2', treeName: 'Tree 2' };
      const treeResponse: ListTreesResponse = <any>{
        items: [
          <any>{
            id: referenceTree1.treeId,
          },
        ],
      };
      const serviceResponse: TC.ServiceResponse<ListTreesResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      spyOn(organizerServiceStub, 'listTrees').and.returnValue(of(serviceResponse));

      const customerId = '1234';
      const referenceTreeIdNameList = [referenceTree1, referenceTree2];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const forestId = `MepWbsCustomerForest_${customerId}_${wbsConfig.environmentType}`;
      const existingTrees = [
        <any>{
          id: referenceTree1.treeId,
          forestId: forestId,
        },
      ];
      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAndCreateCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.updateWbsForestAndTrees({
            forestId: forestId,
            existingTrees: existingTrees,
            additionalTreeIdNameList: [referenceTree2],
          }),
        })
      );
    });

    it('should return createCustomerWbsForest action when no tree is available for the customer forest', () => {
      const organizerServiceStub = TestBed.inject(WbsOrganizerService);
      const treeResponse: ListTreesResponse = <any>{
        items: [],
      };
      const serviceResponse: TC.ServiceResponse<ListTreesResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };
      spyOn(organizerServiceStub, 'listTrees').and.returnValue(of(serviceResponse));

      const customerId = '1234';
      const referenceTreeIdNameList = [<any>{}];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAndCreateCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.createCustomerWbsForest({
            customerId: customerId,
            referenceTreeIdNameList: referenceTreeIdNameList,
          }),
        })
      );
    });
  });

  describe('bulkUpdateNodes$', () => {
    it('should return bulkUpdateNodesSuccess action with empty defaultDeletedNodes payload when result response is OK and no copy of the default node exists', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const wbsNodes: WbsNode[] = [
        {
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'nodeId',
          nodeName: 'nodeName',
          deleted: true,
          isDefaultNodeCopy: false,
        },
      ];

      const nodes: NodeResponse[] = [
        <any>{
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'nodeId',
          name: 'nodeName',
          deleted: true,
        },
      ];

      const serviceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
        data: { nodes: nodes },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: wbsNodes,
            defaultDeletedNodes: [],
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        })
      );

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
    });

    it('should return bulkUpdateNodesSuccess action with defaultDeletedNodes payload when result response is OK and copies of the default nodes should be created', () => {
      const existingDefaultNode: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeIdDefaultEx',
        nodeName: 'node default ex',
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([existingDefaultNode]));

      const defaultNode: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeIdDefault',
        nodeName: 'node default',
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const wbsNode: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
        nodeName: 'node 1',
        deleted: false,
        isDefaultNodeCopy: false,
      };

      const wbsNodes: WbsNode[] = [wbsNode, defaultNode, existingDefaultNode];

      const nodes: NodeResponse[] = [
        <any>{
          forestId: wbsNode.forestId,
          treeId: wbsNode.treeId,
          id: wbsNode.id,
          name: wbsNode.nodeName,
        },
        <any>{
          forestId: defaultNode.forestId,
          treeId: defaultNode.treeId,
          id: defaultNode.id,
          name: defaultNode.nodeName,
          metadata: {
            isDefaultNodeCopy: defaultNode.isDefaultNodeCopy,
          },
        },
        <any>{
          forestId: existingDefaultNode.forestId,
          treeId: existingDefaultNode.treeId,
          id: existingDefaultNode.id,
          name: existingDefaultNode.nodeName,
          deleted: existingDefaultNode.deleted,
          metadata: {
            isDefaultNodeCopy: defaultNode.isDefaultNodeCopy,
          },
        },
      ];

      const serviceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
        data: { nodes: nodes },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedDefaultNode = { ...defaultNode };
      expectedDefaultNode.deleted = true;
      const expectedDefaultDeletedNodes: WbsNode[] = [expectedDefaultNode];
      const expectedWbsNodes: WbsNode[] = [wbsNode, expectedDefaultNode, existingDefaultNode];

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: expectedWbsNodes,
            defaultDeletedNodes: expectedDefaultDeletedNodes,
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        })
      );

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
    });

    it('should return bulkUpdateNodesSuccess action with empty defaultDeletedNodes payload when result response is OK and copies of the default nodes should be updated', () => {
      const defaultNode: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeIdDefault',
        nodeName: 'node default',
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultNode]));

      const wbsNode: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'nodeId',
        nodeName: 'node 1',
        deleted: false,
        isDefaultNodeCopy: false,
      };

      const defaultNodeUpdated = { ...defaultNode };
      defaultNodeUpdated.deleted = true;

      const wbsNodes: WbsNode[] = [wbsNode, defaultNodeUpdated];

      const nodes: NodeResponse[] = [
        <any>{
          forestId: wbsNode.forestId,
          treeId: wbsNode.treeId,
          id: wbsNode.id,
          name: wbsNode.nodeName,
        },
        <any>{
          forestId: defaultNodeUpdated.forestId,
          treeId: defaultNodeUpdated.treeId,
          id: defaultNodeUpdated.id,
          name: defaultNodeUpdated.nodeName,
          deleted: defaultNodeUpdated.deleted,
          metadata: {
            isDefaultNodeCopy: defaultNodeUpdated.isDefaultNodeCopy,
          },
        },
      ];

      const serviceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
        data: { nodes: nodes },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedWbsNodes: WbsNode[] = [wbsNode, defaultNodeUpdated];

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: expectedWbsNodes,
            defaultDeletedNodes: [],
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        })
      );

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
    });

    it('should throw an Error when service response is not OK', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const wbsNodes: WbsNode[] = [
        {
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'nodeId',
          nodeName: 'nodeName',
          deleted: true,
        },
      ];

      const serviceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));
      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: 'forestId', treeId: 'treeId' }),
      });

      const fakeError = `Failed to update Work Breakdown data ${serviceResponse.response.status} ${serviceResponse.response.statusText}`;
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith(fakeError, 'error');
    });
  });

  describe('bulkUpdateNodesSuccess$', () => {
    it('should call bulkUpdateDefaultNodes with defaultDeletedNodes payload', () => {
      const forestId = 'customerForestId';
      const treeId = 'treeId1';
      const defaultDeletedNodes: WbsNode[] = [
        {
          forestId: forestId,
          treeId: treeId,
          id: 'nodeIdDefault1',
          nodeName: 'node default 1',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodesSuccess({
          nodes: [],
          defaultDeletedNodes: defaultDeletedNodes,
          forestId: forestId,
          treeId: treeId,
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodesSuccess$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateDefaultNodes({
            defaultDeletedNodes: defaultDeletedNodes,
            forestId: forestId,
            treeId: treeId,
          }),
        })
      );
    });
  });

  describe('bulkUpdateDefaultNodes$', () => {
    it('should call bulkUpdateNodes when defaultDeletedNodes has elements and return bulkUpdateDefaultNodesSuccess action when result response is OK', () => {
      const customerForestId = 'Mep_customer_forest';
      const treeId = 'treeId1';
      const wbsNode1: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'nodeIdDefault1',
        nodeName: 'node default 1',
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const wbsNode2: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'nodeIdDefault2',
        nodeName: 'node default 2',
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const wbsNode3: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'nodeIdDefault3',
        nodeName: 'node default 3',
      };

      const defaultDeletedNodes: WbsNode[] = [wbsNode1, wbsNode2, wbsNode3];

      const expectedWbsNode1 = <any>{
        forestId: wbsNode1.forestId,
        treeId: wbsNode1.treeId,
        id: wbsNode1.id,
        name: wbsNode1.nodeName,
        deleted: wbsNode1.deleted,
        metadata: {
          isDefaultNodeCopy: wbsNode1.isDefaultNodeCopy,
        },
      };
      const expectedWbsNode2 = <any>{
        forestId: wbsNode2.forestId,
        treeId: wbsNode2.treeId,
        id: wbsNode2.id,
        name: wbsNode2.nodeName,
        deleted: wbsNode2.deleted,
        metadata: {
          isDefaultNodeCopy: wbsNode2.isDefaultNodeCopy,
        },
      };
      const expectedWbsNode3 = <any>{
        forestId: wbsNode3.forestId,
        treeId: wbsNode3.treeId,
        id: wbsNode3.id,
        name: wbsNode3.nodeName,
      };

      const serviceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
        data: { nodes: [expectedWbsNode1, expectedWbsNode2, expectedWbsNode3] },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateDefaultNodes({
          defaultDeletedNodes: defaultDeletedNodes,
          forestId: customerForestId,
          treeId: treeId,
        }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedNodeWithNoMetadata: WbsNode = { ...wbsNode3 };
      expectedNodeWithNoMetadata.deleted = false;
      expectedNodeWithNoMetadata.isDefaultNodeCopy = false;
      const expectedNodes: WbsNode[] = [wbsNode1, wbsNode2, expectedNodeWithNoMetadata];

      expect(effects.bulkUpdateDefaultNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateDefaultNodesSuccess({
            nodes: expectedNodes,
          }),
        })
      );

      const expectedWbsNodesForUpdate: WbsNode[] = [wbsNode1, wbsNode2, wbsNode3];
      expect(bulkUpdateNodesSpy).toHaveBeenCalledWith(expectedWbsNodesForUpdate, customerForestId, treeId);
    });

    using
      .cases([null], [[]])
      .it(
        'should return noDefaultNodeToUpdate action when the defaultDeletedNodes is undefined or empty',
        (defaultDeletedNodes) => {
          const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
          const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes');

          actions$ = hot('a', {
            a: WbsActions.bulkUpdateDefaultNodes({
              defaultDeletedNodes: defaultDeletedNodes,
              forestId: 'forestId',
              treeId: 'treeId',
            }),
          });

          effects = TestBed.inject(WbsEffects);

          expect(effects.bulkUpdateDefaultNodes$).toBeObservable(
            hot('a', {
              a: WbsActions.noDefaultNodeToUpdate(),
            })
          );
          expect(bulkUpdateNodesSpy).not.toHaveBeenCalled();
        }
      );

    it('should throw an Error when service response is not OK', () => {
      const customerForestId = 'Mep_customer_forest';

      const treeId = 'treeId1';
      const defaultDeletedNodes: WbsNode[] = [
        {
          forestId: customerForestId,
          treeId: treeId,
          id: 'nodeId',
          nodeName: 'nodeName',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      const serviceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));
      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateDefaultNodes({
          defaultDeletedNodes: defaultDeletedNodes,
          forestId: customerForestId,
          treeId: treeId,
        }),
      });

      const fakeError = `Failed to update Work Breakdown data ${serviceResponse.response.status} ${serviceResponse.response.statusText}`;
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateDefaultNodes$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith(fakeError, 'error');
    });
  });

  describe('setOrCreateWorkBreakdown$', () => {
    it('should call only prepareNodeCreation() when the node does not exists', () => {
      spyOnProperty(wbsFacade, 'activeWbsNodes$').and.returnValue(of([]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));
      const selectedNode = <WbsNode>{ id: null, nodeName: 'newNode' };

      actions$ = hot('a', {
        a: WbsActions.setOrCreateWorkBreakdown({
          node: selectedNode,
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateWorkBreakdown$).toBeObservable(
        hot('a', {
          a: WbsActions.prepareNodeCreation({
            nodeName: selectedNode.nodeName,
          }),
        })
      );
    });

    it('should call setLastUserWbsNode() with null when no tag has been selected', () => {
      spyOnProperty(wbsFacade, 'activeWbsNodes$').and.returnValue(of([]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));
      const selectedNode = <WbsNode>{ id: null, nodeName: null };

      actions$ = hot('a', {
        a: WbsActions.setOrCreateWorkBreakdown({
          node: selectedNode,
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateWorkBreakdown$).toBeObservable(
        hot('a', {
          a: WbsActions.setLastUserWbsNode({
            node: null,
          }),
        })
      );
    });

    it('should call setLastUserWbsNode() with the node payload when a node has been selected', () => {
      spyOnProperty(wbsFacade, 'activeWbsNodes$').and.returnValue(of([]));
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const selectedNode: WbsNode = {
        id: 'nodeId',
        nodeName: 'newNode',
        treeId: '44-231-treeId',
        forestId: 'forestId',
      };

      actions$ = hot('-a', {
        a: WbsActions.setOrCreateWorkBreakdown({
          node: selectedNode,
        }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateWorkBreakdown$).toBeObservable(
        hot('-(a)', {
          a: WbsActions.setLastUserWbsNode({
            node: selectedNode,
          }),
        })
      );
    });

    describe('estimate line item with a default deleted node', () => {
      it('should call setLastUserWbsNode and bulkUpdateNodes when the node is a default deleted node', () => {
        const nodeName = 'Sanitary Vent';
        const defaultNode: WbsNode = {
          id: '567',
          nodeName: nodeName,
          treeId: '1234',
          forestId: 'Default forest',
          deleted: false,
          isDefaultNodeCopy: false,
        };
        const defaultNodeCopy: WbsNode = {
          id: defaultNode.id,
          nodeName: nodeName,
          treeId: defaultNode.treeId,
          forestId: 'Customer forest',
          deleted: true,
          isDefaultNodeCopy: true,
        };
        spyOnProperty(wbsFacade, 'activeWbsNodes$').and.returnValue(of([defaultNode, <any>{}]));
        spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultNodeCopy, <any>{}]));

        const selectedNode = <WbsNode>{ nodeName: nodeName };

        actions$ = hot('-a', {
          a: WbsActions.setOrCreateWorkBreakdown({
            node: selectedNode,
          }),
        });

        defaultNodeCopy.deleted = false;

        effects = TestBed.inject(WbsEffects);

        expect(effects.setOrCreateWorkBreakdown$).toBeObservable(
          hot('-(ab)', {
            a: WbsActions.setLastUserWbsNode({
              node: defaultNode,
            }),
            b: WbsActions.bulkUpdateNodes({
              nodes: [defaultNodeCopy],
              forestId: defaultNodeCopy.forestId,
              treeId: defaultNodeCopy.treeId,
            }),
          })
        );
      });
    });
  });
});
