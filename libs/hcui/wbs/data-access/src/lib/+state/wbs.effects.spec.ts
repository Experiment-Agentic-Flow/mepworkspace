import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { DiscriminatorIndustry, EstimationSettings, Region } from '@hcworkspace/data-models/estimate-models';
import { Tier, WbsNode } from '@hcworkspace/hcui/wbs/model';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { using } from 'jasmine-test-cases';
import { EMPTY, of, throwError } from 'rxjs';
import * as TC from 'trimble-connect-sdk';
import { ListNodesResponse, ListTreesResponse, NodeResponse, OrgChangesetResponseInline } from 'trimble-connect-sdk';
import { WbsStateService } from '../application-services/wbs-state.service';
import { WbsReferenceData } from '../models/wbsReferenceData';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import { WbsService } from '../services/wbs.service';
import * as WbsActions from './wbs.actions';
import { WbsEffects } from './wbs.effects';
import { WbsFacade } from './wbs.facade';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { WbsFilter } from '../models/wbsFilter';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('WbsEffects', () => {
  let actions$;
  let effects: WbsEffects;
  let organizerServiceStub: WbsOrganizerService = <any>{
    createCustomerForest() { },
    listNodesWithRetry() { },
    createNode() { },
    createTreeWithRetry() { },
    listTrees() { },
    bulkUpdateNodes() { },
  };

  const logsFacadeStub = <any>{
    saveLog() { },
  };

  const toasterServiceStub = <any>{
    error() { },
  };

  let wbsServiceStub: WbsService = <any>{
    loadReferenceData() { },
    createEstimateWbs() { },
    updateWbsTags() { },
    loadTags() { },
    createForest() { },
    createCategories() { },
    listCategories() { },
    getCategory() { }
  };

  const wbsFacade: WbsFacade = <any>{
    getWbsReferenceData() {
      return of();
    },
    getRegionalWbsReferenceDataByTier() {
      return of();
    },
    getRegionalWbsReferenceData() {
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
    get featureProFixedWBS$() {
      return of(false);
    },
    get estimateWbsTreeList$() {
      return EMPTY;
    },
    get featureNewCompanyWBSPage$() {
      return of(false);
    },
    get featureEstimateLevelWBS$() {
      return of(false);
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        WbsEffects,
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: ToastService, useFactory: () => toasterServiceStub },
        { provide: WbsOrganizerService, useFactory: () => organizerServiceStub },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: WbsFacade, useFactory: () => wbsFacade },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(WbsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createCustomerForest$ using Organizer service', () => {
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

    it('should exclude "Work Breakdown" tree when featureEstimateLevelWBS$ is true', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const wbsStateService = TestBed.inject(WbsStateService);
      const treeResponse: WbsTreeResponse = <any>{
        forestId: 'testForestId',
      };
      const serviceSpy = spyOn(wbsServiceStub, 'createForest').and.returnValue(of(treeResponse));
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));
      spyOnProperty(wbsStateService, 'featureEstimateLevelWBS$').and.returnValue(of(true));
  
      const workBreakdownTree = { treeId: 'WorkBreakdownId', treeName: 'Work Breakdown' };
      const secondTree = { treeId: 'testTree2', treeName: 'Tree 2' };
      const thirdTree = { treeId: 'testTree3', treeName: 'Tree 3' };
      
      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: 'testForestId',
          referenceTreeIdNameList: [workBreakdownTree, secondTree, thirdTree],
        }),
      });
  
      const effects = TestBed.inject(WbsEffects);
  
      expect(effects.createCustomerForest$).toBeObservable(
        hot('(a)', {
          a: WbsActions.createCustomerForestWbsSuccess({
            wbsTreeResponse: treeResponse,
            additionalTreesToCreate: [thirdTree],
          }),
        })
      );
  
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createCustomerForest$ when featureNewCompanyWBSPage is true', () => {
    it('should call createCustomerForest() method and dispatch createCustomerForestWbsSuccess action with wbsTreeResponse and additionalTreesToCreate when service result is Ok', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const wbsStateService = TestBed.inject(WbsStateService);
      const treeResponse: WbsTreeResponse = <any>{
        forestId: 'testForestId',
      };
      const serviceSpy = spyOn(wbsServiceStub, 'createForest').and.returnValue(of(treeResponse));
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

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

    it('should dispatch wbsSetupError action when there is an error from WbsService', () => {
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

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

      const wbsServiceStub = TestBed.inject(WbsService);

      spyOn(wbsServiceStub, 'createForest').and.returnValue(cold('#', {}, 'error'));

      const effects = TestBed.inject(WbsEffects);

      expect(effects.createCustomerForest$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });

    it('should return checkAndCreateCustomerWbsForest action when there is an error with retry on true', () => {
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const customerId = 'test_custId';
      const referenceTreeIdNameList = [{ treeId: '1', treeName: 'tree' }];
      actions$ = hot('a', {
        a: WbsActions.createCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      spyOn(wbsService, 'createForest').and.returnValue(cold('#', {}, { retry: true }));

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

    it('should call getRegionalWbsReferenceDataByTier with the Tier.Pro when featureProFixedWBS is true', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      const region = 'US';
      const industry = DiscriminatorIndustry.Electrical;
      const tier = Tier.Pro;
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ industry: industry, region: region })
      );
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

    it('should call getRegionalWbsReferenceDataByTier with the Tier.Base when featureProFixedWBS is false', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });
      const wbsStateService = TestBed.inject(WbsStateService);
      const region = 'US';
      const industry = DiscriminatorIndustry.Electrical;
      const tier = Tier.Base;
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ industry: industry, region: region })
      );
      spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(false));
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

    it('should call getRegionalWbsReferenceData without tier when featureEstimateLevelWBS is true', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      const region = 'US';
      const industry = DiscriminatorIndustry.Electrical;
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ industry: industry, region: region })
      );
      spyOnProperty(wbsStateService, 'featureEstimateLevelWBS$').and.returnValue(of(true));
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
      const selectorSpy = spyOn(wbsFacade, 'getRegionalWbsReferenceData').and.returnValue(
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
      expect(selectorSpy).toHaveBeenCalledWith(region);
    });

    it('should return wbsError action when a reference data wbs is not defined and featureEstimateLevelWBS is true', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ industry: 'Electrical', region: 'UK' })
      );

      const wbsFacade = TestBed.inject(WbsFacade);
      const selectorSpy = spyOn(wbsFacade, 'getRegionalWbsReferenceData').and.returnValue(of(null));
      spyOnProperty(wbsStateService, 'featureEstimateLevelWBS$').and.returnValue(of(true));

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

  });

  describe('loadNodes$ using Organizer service', () => {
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
        hot('a', { a: WbsActions.loadNodesSuccess({ tags: expectedNodes }) })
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

  describe('loadNodes$ when featureNewCompanyWBSPage is true', () => {
    it('should return loadNodesSuccess action with the tags payload', () => {
      const forestId = 'testForest';
      const treeId = 'testtreeId';
      const expectedPayload = [{ forestId: forestId, treeId: treeId, deletedNodes: true }];

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const tags = [
        <WbsNode>{
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testNodeName',
          id: 'testNodeId',
          deleted: undefined,
        },
        <WbsNode>{
          forestId: forestId,
          treeId: treeId,
          nodeName: 'testNodeName',
          id: 'testNodeId',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const wbsService = TestBed.inject(WbsService);
      const loadTagsSpy = spyOn(wbsService, 'loadTags').and.returnValue(of(tags));

      effects = TestBed.inject(WbsEffects);
      const expectedTags: WbsNode[] = [
        {
          forestId: tags[0].forestId,
          treeId: tags[0].treeId,
          nodeName: tags[0].nodeName,
          id: tags[0].id,
          deleted: undefined,
          isDefaultNodeCopy: false,
        },
        {
          forestId: tags[1].forestId,
          treeId: tags[1].treeId,
          nodeName: tags[1].nodeName,
          id: tags[1].id,
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];

      expect(effects.loadNodes$).toBeObservable(
        hot('a', { a: WbsActions.loadNodesSuccess({ tags: expectedTags }) })
      );
      expect(loadTagsSpy).toHaveBeenCalledTimes(1);
    });

    it('should return loadNodesError action when there is an error on load nodes', () => {
      const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: false }];

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const wbsService = TestBed.inject(WbsService);
      spyOn(wbsService, 'loadTags').and.returnValue(cold('#', {}, 'error'));

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadNodes$).toBeObservable(hot('a', { a: WbsActions.loadNodesError() }));
    });

    it('should return loadNodes action when there is an error with retry on true', () => {
      const expectedPayload = [{ forestId: 'ForestTest', treeId: 'TreeTest', deletedNodes: false }];
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      actions$ = hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) });

      const wbsService = TestBed.inject(WbsService);
      spyOn(wbsService, 'loadTags').and.returnValue(cold('#', {}, { retry: true }));

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadNodes$).toBeObservable(
        hot('a', { a: WbsActions.loadNodes({ treesInformation: expectedPayload }) })
      );
    });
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

    it('should show a toaster and log it to console when service response is not OK', () => {
      const serviceResponse: TC.ServiceResponse<NodeResponse> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const createNodeSpy = spyOn(wbsOrganizerService, 'createNode').and.returnValue(of(serviceResponse));
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = spyOn(toasterService, 'error');

      actions$ = hot('a', { a: WbsActions.createNode({ node: <any>{} }) });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to add tag';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.createNode$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(createNodeSpy).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });

    it('should show a toaster and log it to console when service throws an Error', () => {
      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const createNodeSpy = spyOn(wbsOrganizerService, 'createNode').and.returnValue(throwError({ error: 400 }));
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = spyOn(toasterService, 'error');

      actions$ = hot('a', { a: WbsActions.createNode({ node: <any>{} }) });

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to add tag';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.createNode$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(createNodeSpy).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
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

  describe('setOrCreateCustomerTrees$ using Organizer service', () => {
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
            existingTrees: treeResponse.items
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

  describe('setOrCreateCustomerTrees$ when featureNewCompanyWBSPage is true', () => {
    it('should return a setCustomerTrees action with the customerTrees when all the reference trees exist on checkExistingCustomerTrees', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree = { treeId: '1', treeName: 'testTree1' };
      const treeResponse: WbsTreeResponse =
        <WbsTreeResponse>{
          id: '1',
          name: 'testTree1'
        };
      const treeListResponse: WbsTreeResponse[] = [
        <WbsTreeResponse>{
          id: '1',
          name: 'testTree1'
        }];

      const serviceSpy = spyOn(wbsServiceStub, 'getCategory').and.returnValue(of(treeResponse));

      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({ forestId: 'forestId', referenceTreeIdNameList: [referenceTree] }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: WbsActions.setCustomerTrees({ customerTrees: treeListResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a createAdditionalTreesForForest action with the trees to create and forest when reference trees do not exist', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      const customerId = 'test_customerId';
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{
          tenant: customerId,
        })
      );
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree = { treeId: 'testTree1', treeName: 'Tree 1' };
      const treeResponse: WbsTreeResponse =
        <WbsTreeResponse>{
          id: referenceTree.treeId
        };
      const serviceSpy = spyOn(wbsServiceStub, 'getCategory').and.returnValues(of(treeResponse), of(null));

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
            existingTrees: [treeResponse]
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(2);
    });

    it('should return wbsSetupError when there is an error from wbs service on list trees', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({
          forestId: 'forestId',
          referenceTreeIdNameList: [{ treeId: '1', treeName: 'tree' }],
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      spyOn(wbsService, 'getCategory').and.returnValue(cold('#', {}, 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to list Work Breakdown categories';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });

    it('should exclude "Work Breakdown" tree when featureEstimateLevelWBS is true ', () => {
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{
          tenant: 'test_customerId',
        })
      );
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));
      spyOnProperty(wbsStateService, 'featureEstimateLevelWBS$').and.returnValue(of(true));

      const wbsServiceStub = TestBed.inject(WbsService);
      const referenceTree = { treeId: '1', treeName: 'testTree1' };
      const workBreakdownTree = { treeId: '2', treeName: 'Work Breakdown' };
      const referenceTreeIdNameList = [referenceTree, workBreakdownTree];
      const treeResponse: WbsTreeResponse =
        <WbsTreeResponse>{
          id: '1',
          name: 'testTree1'
        };
      const workBreakdownTreeResponse: WbsTreeResponse =
        <WbsTreeResponse>{
          id: '2',
          name: 'Work Breakdown'
        };

      const treeListResponse: WbsTreeResponse[] = [treeResponse, workBreakdownTreeResponse];

      const serviceSpy = spyOn(wbsServiceStub, 'getCategory').and.returnValues(of(treeResponse), of(workBreakdownTreeResponse));

      actions$ = hot('a', {
        a: WbsActions.checkExistingCustomerTrees({ forestId: 'forestId', referenceTreeIdNameList: referenceTreeIdNameList }),
      });

      const effects = TestBed.inject(WbsEffects);

      expect(effects.setOrCreateCustomerTrees$).toBeObservable(
        hot('a', { a: WbsActions.setCustomerTrees({ customerTrees: treeListResponse }) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('createAdditionalTreesForForest$ using Oranizer service', () => {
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

  describe('createAdditionalTreesForForest$ when featureNewCompanyWBSPage is true', () => {
    it('should return a createAdditionalTreesForForestSuccess action with the trees that were created', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const referenceTrees = [
        { treeId: 'testTree1', treeName: 'Tree 1' },
        { treeId: 'testTree2', treeName: 'Tree 2' },
      ];

      const treesResponse: WbsTreeResponse[] = [
        <WbsTreeResponse>{
          id: referenceTrees[0].treeId
        },
        <WbsTreeResponse>{
          id: referenceTrees[1].treeId
        }
      ];

      const serviceSpy = spyOn(wbsServiceStub, 'createCategories').and.returnValues(
        of(treesResponse));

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
            customerTrees: treesResponse,
          }),
        })
      );
      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should return wbsSetupError when there is an error from wbs service on create trees', () => {
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      actions$ = hot('a', {
        a: WbsActions.createAdditionalTreesForForest({
          forestId: 'forestId',
          referenceTreeIdNameList: [{ treeId: 'testTree1', treeName: 'Tree 1' }],
          customerId: 'test_customerId',
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      spyOn(wbsService, 'createCategories').and.returnValue(cold('#', {}, 'error'));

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
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const forestId = 'forestId';
      const referenceTreeIdNameList = [{ treeId: 'testTree1', treeName: 'Tree 1' }];
      actions$ = hot('a', {
        a: WbsActions.createAdditionalTreesForForest({
          forestId: forestId,
          referenceTreeIdNameList: referenceTreeIdNameList,
          customerId: 'test_customerId',
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      spyOn(wbsService, 'createCategories').and.returnValue(cold('#', {}, { retry: true }));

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

  describe('saveWbsForEstimate', () => {
    it('should return saveWbsForEstimateSuccess action with the wbs estimate trees and estimate payload', () => {
      const expectedPayload = {
        wbsFilter: <WbsFilter>{
          industry: DiscriminatorIndustry.Electrical,
          region: <Region>'US',
          customerForestId: 'testForest',
          estimateId: 'estimate1'
        },
        estimate: <any>{
          id: 'estimate1',
          name: 'test estimate'
        }
      };

      actions$ = hot('a', { a: WbsActions.saveWbsForEstimate({ wbsFilter: expectedPayload.wbsFilter, estimate: expectedPayload.estimate }) });

      const trees = [
        <any>{
          treeId: 'testtreeId1',
          name: 'testNodeName1',
        },
        <any>{
          treeId: 'testtreeId2',
          name: 'testNodeName2',
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      const createEstimateWbsSpy = spyOn(wbsService, 'createEstimateWbs').and.returnValue(of(trees));

      effects = TestBed.inject(WbsEffects);

      expect(effects.saveWbsForEstimate$).toBeObservable(
        hot('a', { a: WbsActions.saveWbsForEstimateSuccess({ wbsEstimateTrees: trees, estimate: expectedPayload.estimate }) })
      );
      expect(createEstimateWbsSpy).toHaveBeenCalledTimes(1);
    });

    it('should return saveWbsForEstimateError action when there is an error on saving wbs for estimate', () => {
      const expectedPayload = {
        wbsFilter: <WbsFilter>{
          industry: DiscriminatorIndustry.Electrical,
          region: <Region>'US',
          customerForestId: 'testForest',
          estimateId: 'estimate1'
        },
        estimate: <any>{
          id: 'estimate1',
          name: 'test estimate'
        }
      };

      actions$ = hot('a', { a: WbsActions.saveWbsForEstimate({ wbsFilter: expectedPayload.wbsFilter, estimate: expectedPayload.estimate }) });

      const wbsService = TestBed.inject(WbsService);
      spyOn(wbsService, 'createEstimateWbs').and.returnValue(cold('#', {}, 'error'));

      effects = TestBed.inject(WbsEffects);

      expect(effects.saveWbsForEstimate$).toBeObservable(hot('a', { a: WbsActions.saveWbsForEstimateError() }));
    });
  });

  describe('checkAndCreateCustomerWbsForest$ using Organizer service', () => {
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
      const environmentType = TestBed.inject(ENVIRONMENT_TYPE);

      const forestId = `MepWbsCustomerForest_${customerId}_${environmentType}`;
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

  describe('checkAndCreateCustomerWbsForest$ when featureNewCompanyWBSPage is true', () => {
    it('should return updateWbsForestAndTrees action when trees are available for the customer forest', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const wbsStateService = TestBed.inject(WbsStateService);
      const referenceTree1 = { treeId: 'testTree1', treeName: 'Tree 1' };
      const referenceTree2 = { treeId: 'testTree2', treeName: 'Tree 2' };
      const treeResponse: WbsTreeResponse =
        <WbsTreeResponse>{
          id: referenceTree1.treeId,
        };

      spyOn(wbsServiceStub, 'getCategory').and.returnValues(of(treeResponse), of(null));
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const customerId = '1234';
      const referenceTreeIdNameList = [referenceTree1, referenceTree2];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });
      const environmentType = TestBed.inject(ENVIRONMENT_TYPE);

      const forestId = `MepWbsCustomerForest_${customerId}_${environmentType}`;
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
      const wbsServiceStub = TestBed.inject(WbsService);
      const wbsStateService = TestBed.inject(WbsStateService);
      const treeResponse: WbsTreeResponse = <WbsTreeResponse>{};

      spyOn(wbsServiceStub, 'getCategory').and.returnValues(of(treeResponse));
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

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

    it('should exclude "Work Breakdown" tree when featureEstimateLevelWBS is true ', () => {
      const wbsServiceStub = TestBed.inject(WbsService);
      const wbsStateService = TestBed.inject(WbsStateService);
      const referenceTree = { treeId: 'testTree1', treeName: 'Tree 1' };
      const workBreakDownTree = { treeId: 'WorkBreakdownId', treeName: 'Work Breakdown' };

      spyOn(wbsServiceStub, 'getCategory').and.returnValue(of(null));
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));
      spyOnProperty(wbsStateService, 'featureEstimateLevelWBS$').and.returnValue(of(true));

      const customerId = '1234';
      const referenceTreeIdNameList = [referenceTree, workBreakDownTree];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });
      const environmentType = TestBed.inject(ENVIRONMENT_TYPE);

      const forestId = `MepWbsCustomerForest_${customerId}_${environmentType}`;
      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAndCreateCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.updateWbsForestAndTrees({
            forestId: forestId,
            existingTrees: [],
            additionalTreeIdNameList: [referenceTree],
          }),
        })
      );
    });

    it('should return wbsSetupError when there is an error from wbs service on get category', () => {
      const wbsStateService = TestBed.inject(WbsStateService);

      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const customerId = '1234';
      const referenceTreeIdNameList = [<any>{}];
      actions$ = hot('a', {
        a: WbsActions.checkAndCreateCustomerWbsForest({
          customerId: customerId,
          referenceTreeIdNameList: referenceTreeIdNameList,
        }),
      });

      const wbsService = TestBed.inject(WbsService);
      spyOn(wbsService, 'getCategory').and.returnValue(cold('#', {}, 'error'));

      const translocoService = TestBed.inject(TranslocoService);
      const fakeError = 'Failed to list Work Breakdown categories';
      spyOn(translocoService, 'translate').and.returnValue(fakeError);
      const payloadError = { message: fakeError, error: 'error' };

      const effects = TestBed.inject(WbsEffects);

      expect(effects.checkAndCreateCustomerWbsForest$).toBeObservable(
        hot('a', { a: WbsActions.wbsSetupError({ message: payloadError.message, error: payloadError.error }) })
      );
    });
  });

  describe('bulkUpdateNodes$ using Organizer service', () => {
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

    it('should show a toaster with fail to delete and log it in console when service response is not OK', () => {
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
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: 'forestId', treeId: 'treeId' }),
      });

      const fakeError = 'Failed to delete tag';
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsNodes }) }));

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });

    it('should show a toaster with fail to add and log it in console when service response is not OK', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const wbsNodes: WbsNode[] = [
        {
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'nodeId',
          nodeName: 'nodeName',
          deleted: false,
        },
      ];

      const serviceResponse: TC.ServiceResponse<OrgChangesetResponseInline> = <any>{
        data: {},
        response: <any>{ ok: false, status: 500, statusText: 'error' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(of(serviceResponse));
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: 'forestId', treeId: 'treeId' }),
      });

      const fakeError = 'Failed to add tag';
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsNodes }) }));

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });

    it('should show a toaster with fail to add and log it in console when service throws an Error', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const wbsNodes: WbsNode[] = [
        {
          forestId: null,
          treeId: null,
          id: 'nodeId',
          nodeName: 'nodeName',
          deleted: false,
        },
      ];

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(
        throwError({ error: 400 })
      );
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: null, treeId: null }),
      });

      const fakeError = 'Failed to add tag';
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsNodes }) }));

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });

    it('should show a toaster with fail to delete and log it in console when service throws an Error', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const wbsNodes: WbsNode[] = [
        {
          forestId: null,
          treeId: null,
          id: 'nodeId',
          nodeName: 'nodeName',
          deleted: true,
        },
      ];

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const bulkUpdateNodesSpy = spyOn(wbsOrganizerService, 'bulkUpdateNodes').and.returnValue(
        throwError({ error: 400 })
      );
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsNodes, forestId: null, treeId: null }),
      });

      const fakeError = 'Failed to delete tag';
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsNodes }) }));

      expect(bulkUpdateNodesSpy).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });
  });

  describe('bulkUpdateNodes$ when featureNewCompanyWBSPage is true', () => {
    it('should return bulkUpdateNodesSuccess action with empty defaultDeletedNodes payload when no copy of the default node exists', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const wbsTags: WbsNode[] = [
        {
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'tagId',
          nodeName: 'tagName',
          deleted: true,
          isDefaultNodeCopy: false,
        },
      ];

      const tagsResponse: WbsNode[] = [
        <WbsNode>{
          forestId: 'forestId',
          treeId: 'treeId',
          id: 'tagId',
          nodeName: 'tagName',
          deleted: true,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      const updateWbsTagsSpy = spyOn(wbsService, 'updateWbsTags').and.returnValue(of(tagsResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: wbsTags,
            defaultDeletedNodes: [],
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        })
      );

      expect(updateWbsTagsSpy).toHaveBeenCalledTimes(1);
    });

    it('should return bulkUpdateNodesSuccess action with defaultDeletedNodes payload when copies of the default nodes should be created', () => {
      const existingDefaultTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagIdDefaultEx',
        nodeName: 'tag default ex',
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([existingDefaultTag]));

      const defaultTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagIdDefault',
        nodeName: 'tag default',
        deleted: false,
        isDefaultNodeCopy: true,
      };

      const wbsTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagId',
        nodeName: 'tag 1',
        deleted: false,
        isDefaultNodeCopy: false,
      };

      const wbsTags: WbsNode[] = [wbsTag, defaultTag, existingDefaultTag];

      const tagsResponse: WbsNode[] = [
        <WbsNode>{
          forestId: wbsTag.forestId,
          treeId: wbsTag.treeId,
          id: wbsTag.id,
          nodeName: wbsTag.nodeName,
        },
        <WbsNode>{
          forestId: defaultTag.forestId,
          treeId: defaultTag.treeId,
          id: defaultTag.id,
          nodeName: defaultTag.nodeName,
          isDefaultNodeCopy: defaultTag.isDefaultNodeCopy
        },
        <WbsNode>{
          forestId: existingDefaultTag.forestId,
          treeId: existingDefaultTag.treeId,
          id: existingDefaultTag.id,
          nodeName: existingDefaultTag.nodeName,
          deleted: existingDefaultTag.deleted,
          isDefaultNodeCopy: defaultTag.isDefaultNodeCopy
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      const updateWbsTagsSpy = spyOn(wbsService, 'updateWbsTags').and.returnValue(of(tagsResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedDefaultNode = { ...defaultTag };
      expectedDefaultNode.deleted = true;
      const expectedDefaultDeletedNodes: WbsNode[] = [expectedDefaultNode];
      const expectedWbsNodes: WbsNode[] = [wbsTag, expectedDefaultNode, existingDefaultTag];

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

      expect(updateWbsTagsSpy).toHaveBeenCalledTimes(1);
    });

    it('should return bulkUpdateNodesSuccess action with empty defaultDeletedNodes payload when copies of the default nodes should be updated', () => {
      const defaultTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagIdDefault',
        nodeName: 'tag default',
        deleted: false,
        isDefaultNodeCopy: true,
      };
      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([defaultTag]));

      const wbsTag: WbsNode = {
        forestId: 'forestId',
        treeId: 'treeId',
        id: 'tagId',
        nodeName: 'tag 1',
        deleted: false,
        isDefaultNodeCopy: false,
      };

      const defaultNodeUpdated = { ...defaultTag };
      defaultNodeUpdated.deleted = true;

      const wbsTags: WbsNode[] = [wbsTag, defaultNodeUpdated];

      const tagsResponse: WbsNode[] = [
        <WbsNode>{
          forestId: wbsTag.forestId,
          treeId: wbsTag.treeId,
          id: wbsTag.id,
          nodeName: wbsTag.nodeName,
        },
        <WbsNode>{
          forestId: defaultNodeUpdated.forestId,
          treeId: defaultNodeUpdated.treeId,
          id: defaultNodeUpdated.id,
          nodeName: defaultNodeUpdated.nodeName,
          deleted: defaultNodeUpdated.deleted,
          isDefaultNodeCopy: defaultNodeUpdated.isDefaultNodeCopy
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      const updateWbsTagsSpy = spyOn(wbsService, 'updateWbsTags').and.returnValue(of(tagsResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: 'forestId', treeId: 'treeId' }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedWbsTags: WbsNode[] = [wbsTag, defaultNodeUpdated];

      expect(effects.bulkUpdateNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateNodesSuccess({
            nodes: expectedWbsTags,
            defaultDeletedNodes: [],
            forestId: 'forestId',
            treeId: 'treeId',
          }),
        })
      );

      expect(updateWbsTagsSpy).toHaveBeenCalledTimes(1);
    });

    it('should show a toaster with fail to add and log it in console when service throws an Error', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const wbsTags: WbsNode[] = [
        {
          forestId: null,
          treeId: null,
          id: 'tagId',
          nodeName: 'tagName',
          deleted: false,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      const updateWbsTagsSpy = spyOn(wbsService, 'updateWbsTags').and.returnValue(
        throwError({ error: 400 })
      );
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: null, treeId: null }),
      });

      const fakeError = 'Failed to add tag';
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsTags }) }));

      expect(updateWbsTagsSpy).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
    });

    it('should show a toaster with fail to delete and log it in console when service throws an Error', () => {
      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'defaultNodeCopies$').and.returnValue(of([]));

      const wbsStateService: WbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const wbsTags: WbsNode[] = [
        {
          forestId: null,
          treeId: null,
          id: 'tagId',
          nodeName: 'tagName',
          deleted: true,
        },
      ];

      const wbsService = TestBed.inject(WbsService);
      const updateWbsTagsSpy = spyOn(wbsService, 'updateWbsTags').and.returnValue(
        throwError({ error: 400 })
      );
      const toasterService = TestBed.inject(ToastService);
      const toasterServiceSpy = spyOn(toasterService, 'error');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateNodes({ nodes: wbsTags, forestId: null, treeId: null }),
      });

      const fakeError = 'Failed to delete tag';
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateNodes$).toBeObservable(hot('a', { a: WbsActions.bulkUpdateNodesFailure({ nodes: wbsTags }) }));

      expect(updateWbsTagsSpy).toHaveBeenCalledTimes(1);
      expect(toasterServiceSpy).toHaveBeenCalledWith(fakeError);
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

  describe('bulkUpdateDefaultNodes$ using Organizer service', () => {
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

  describe('bulkUpdateDefaultNodes$ when featureNewCompanyWBSPage is true', () => {
    it('should call bulkUpdateNodes when defaultDeletedNodes has elements and return bulkUpdateDefaultNodesSuccess action', () => {
      const customerForestId = 'Mep_customer_forest';
      const treeId = 'treeId1';
      const wbsTag1: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'tagIdDefault1',
        nodeName: 'tag default 1',
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const wbsTag2: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'tagIdDefault2',
        nodeName: 'tag default 2',
        deleted: true,
        isDefaultNodeCopy: true,
      };

      const wbsTag3: WbsNode = {
        forestId: customerForestId,
        treeId: treeId,
        id: 'tagIdDefault3',
        nodeName: 'tag default 3',
      };

      const defaultDeletedTags: WbsNode[] = [wbsTag1, wbsTag2, wbsTag3];

      const expectedWbsTag1 = <WbsNode>{
        forestId: wbsTag1.forestId,
        treeId: wbsTag1.treeId,
        id: wbsTag1.id,
        nodeName: wbsTag1.nodeName,
        deleted: wbsTag1.deleted,
        isDefaultNodeCopy: wbsTag1.isDefaultNodeCopy
      };
      const expectedWbsTag2 = <WbsNode>{
        forestId: wbsTag2.forestId,
        treeId: wbsTag2.treeId,
        id: wbsTag2.id,
        nodeName: wbsTag2.nodeName,
        deleted: wbsTag2.deleted,
        isDefaultNodeCopy: wbsTag2.isDefaultNodeCopy
      };
      const expectedWbsTag3 = <WbsNode>{
        forestId: wbsTag3.forestId,
        treeId: wbsTag3.treeId,
        id: wbsTag3.id,
        nodeName: wbsTag3.nodeName,
      };
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const serviceResponse: WbsNode[] = [expectedWbsTag1, expectedWbsTag2, expectedWbsTag3];

      const wbsService = TestBed.inject(WbsService);
      const updateWbsTagsSpy = spyOn(wbsService, 'updateWbsTags').and.returnValue(of(serviceResponse));

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateDefaultNodes({
          defaultDeletedNodes: defaultDeletedTags,
          forestId: customerForestId,
          treeId: treeId,
        }),
      });

      effects = TestBed.inject(WbsEffects);

      const expectedTagWithNoMetadata: WbsNode = { ...wbsTag3 };
      expectedTagWithNoMetadata.deleted = false;
      expectedTagWithNoMetadata.isDefaultNodeCopy = false;
      const expectedTags: WbsNode[] = [wbsTag1, wbsTag2, expectedTagWithNoMetadata];

      expect(effects.bulkUpdateDefaultNodes$).toBeObservable(
        hot('a', {
          a: WbsActions.bulkUpdateDefaultNodesSuccess({
            nodes: expectedTags,
          }),
        })
      );

      const expectedWbsTagsForUpdate: WbsNode[] = [wbsTag1, wbsTag2, wbsTag3];
      expect(updateWbsTagsSpy).toHaveBeenCalledWith(expectedWbsTagsForUpdate, customerForestId, treeId);
    });

    it('should throw an Error when service response is not OK', () => {
      const customerForestId = 'Mep_customer_forest';

      const treeId = 'treeId1';
      const defaultDeletedTags: WbsNode[] = [
        {
          forestId: customerForestId,
          treeId: treeId,
          id: 'tagId',
          nodeName: 'tagName',
          deleted: true,
          isDefaultNodeCopy: true,
        },
      ];
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'featureNewCompanyWBSPage$').and.returnValue(of(true));

      const error = <any>{
        message: 'Failed to update Work Breakdown data',
        status: 400
      };
      const wbsService = TestBed.inject(WbsService);
      const updateWbsTagsSpy = spyOn(wbsService, 'updateWbsTags').and.returnValue(
        throwError(error)
      );

      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      actions$ = hot('a', {
        a: WbsActions.bulkUpdateDefaultNodes({
          defaultDeletedNodes: defaultDeletedTags,
          forestId: customerForestId,
          treeId: treeId,
        }),
      });

      const fakeError = 'Failed to update Work Breakdown data';
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue(fakeError);

      effects = TestBed.inject(WbsEffects);

      expect(effects.bulkUpdateDefaultNodes$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(updateWbsTagsSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith(fakeError, 'error');
    });
  });
});
