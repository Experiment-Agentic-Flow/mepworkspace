import { WbsConfig } from './../config/wbsConfig';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/utils-common';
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
import { DiscriminatorIndustry, EstimationSettings } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from './wbs.facade';
import { WbsStateService } from '../application-services/wbs-state.service';
import { ListNodesResponse } from 'trimble-connect-sdk';
import { using } from 'jasmine-test-cases';

describe('WbsEffects', () => {
  let actions$: Observable<any>;
  let effects: WbsEffects;
  let organizerServiceStub: WbsOrganizerService = <any>{
    createCustomerForest() {},
    listNodes() {}
  };

  const wbsConfig: WbsConfig = <any>{};

  const toastServiceStub = <any>{
    error(message: string) {}
  };

  let wbsServiceStub: WbsService = <any>{
    loadReferenceData() {}
  };

  const wbsFacade: WbsFacade = <any>{
    getWbsByRegionIndustryName() {
      return of();
    }
  };

  const wbsStateService: WbsStateService = <any>{
    get companyRegion$() {
      return EMPTY;
    },
    get companyIndustry$() {
      return EMPTY;
    },
    get companySettings$() {
      return EMPTY;
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        WbsEffects,
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: WbsOrganizerService, useFactory: () => organizerServiceStub },
        { provide: WbsConfig, useFactory: () => wbsConfig },
        { provide: WbsService, useFactory: () => wbsServiceStub },
        { provide: WbsFacade, useFactory: () => wbsFacade },
        { provide: WbsStateService, useFactory: () => wbsStateService },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', () => {
    effects = TestBed.inject(WbsEffects);
    expect(effects).toBeTruthy();
  });

  describe('createCustomerForest$', () => {
    it('should call createCustomerForest() method and dispatch createCustomerForestWbsSuccess action when service result is Ok', fakeAsync(() => {
      actions$ = of(WbsActions.createCustomerWbsForest({ customerId: 'testForestId', referenceTreeId: '' }));
      organizerServiceStub = TestBed.inject(WbsOrganizerService);

      const treeResponse: WbsTreeResponse = <any>{
        forestId: 'testForestId'
      };
      const serviceResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: true, status: 200, statusText: 'OK' }
      };
      const serviceSpy = spyOn(organizerServiceStub, 'createCustomerForest').and.returnValue(of(serviceResponse));

      effects = TestBed.inject(WbsEffects);

      const result = [];
      effects.createCustomerForest$.subscribe(res => {
        result.push(res);
        expect(res).toEqual(WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse }));
      });
      tick();

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch wbsError action when response.ok is false ', () => {
      actions$ = of(WbsActions.createCustomerWbsForest({ customerId: 'testForestId', referenceTreeId: '' }));
      organizerServiceStub = TestBed.inject(WbsOrganizerService);

      const treeResponse: WbsTreeResponse = <any>{
        forestId: 'testForestId'
      };
      const serviceResponse: TC.ServiceResponse<WbsTreeResponse> = <any>{
        data: treeResponse,
        response: <any>{ ok: false, status: 404, statusText: 'Not found' }
      };
      const serviceSpy = spyOn(organizerServiceStub, 'createCustomerForest').and.returnValue(of(serviceResponse));
      const payloadError = { message: 'Create Customer Wbs Forest request failed. Status: 404', error: 'Not found' };

      effects = TestBed.inject(WbsEffects);

      const result = [];
      effects.createCustomerForest$.subscribe(res => {
        result.push(res);
        expect(res).toEqual(WbsActions.wbsError(payloadError));
      });
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch wbsError action when there is an error from WbsOrganizerService', () => {
      actions$ = of(WbsActions.createCustomerWbsForest({ customerId: 'testForestId', referenceTreeId: '' }));
      organizerServiceStub = TestBed.inject(WbsOrganizerService);

      const serviceSpy = spyOn(organizerServiceStub, 'createCustomerForest').and.returnValue(cold('#', {}, 'error'));

      const payloadError = { message: 'Create Customer Wbs Forest request failed!', error: 'error' };

      effects = TestBed.inject(WbsEffects);

      const result = [];
      effects.createCustomerForest$.subscribe(res => {
        result.push(res);
        expect(res).toEqual(WbsActions.wbsError(payloadError));
      });
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('wbsError$', () => {
    using
      .cases([{ message: 'error message', error: { message: 'error-stack' } }], [{ message: 'error message' }])
      .it('should redirect to /apiError and show toast error when wbsError action is dispatched ', payloadError => {
        const router = TestBed.inject(Router);
        const routerSpy = spyOn(router, 'navigate');

        const toastServiceStub = TestBed.inject(ToastService);
        const toastSpy = spyOn(toastServiceStub, 'error');

        actions$ = hot('a', { a: WbsActions.wbsError(payloadError) });

        effects = TestBed.inject(WbsEffects);

        expect(effects.wbsError$).toBeObservable(actions$);
        expect(routerSpy).toHaveBeenCalledWith(['apiError']);
        expect(toastSpy).toHaveBeenCalledWith(`${payloadError.message}: ${payloadError.error?.message}`);
      });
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
          treeName: 'testTreeName'
        }
      ];

      const serviceSpy = spyOn(wbsServiceStub, 'loadReferenceData').and.returnValue(of(wbsReferenceDataResponse));

      effects = TestBed.inject(WbsEffects);

      const result = [];
      effects.loadReferenceData$.subscribe(response => {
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
      const payloadError = { message: 'Load Wbs Reference Data request failed!', error: 'error' };

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadReferenceData$).toBeObservable(cold('a', { a: WbsActions.wbsError(payloadError) }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('checkforCustomerWbsForest$', () => {
    it('should dispatch [Wbs] Create Customer Wbs Forest on checkforCustomerWbsForest action when wbsForestId is null', () => {
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(<any>{ tenant: '12345678' }));
      const referenceTreeId = '12';

      actions$ = hot('a', { a: WbsActions.checkforCustomerWbsForest({ referenceTreeId: referenceTreeId }) });

      const subject: WbsEffects = TestBed.inject(WbsEffects);

      expect(subject.checkForCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.createCustomerWbsForest({ customerId: '12345678', referenceTreeId: referenceTreeId })
        })
      );
    });

    it('should dispatch [Wbs] Customer Has Wbs Forest on checkforCustomerWbsForest action when wbsForestId is not null ', () => {
      const estimationSettings: EstimationSettings = {
        wbsForestId: 'forestID'
      };
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ estimationSettings: estimationSettings })
      );
      const referenceTreeId = '12';

      actions$ = hot('a', { a: WbsActions.checkforCustomerWbsForest({ referenceTreeId: referenceTreeId }) });

      const subject: WbsEffects = TestBed.inject(WbsEffects);

      expect(subject.checkForCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.customerHasWbsForest({
            forestId: estimationSettings.wbsForestId,
            referenceTreeId: referenceTreeId
          })
        })
      );
    });
  });

  describe('loadReferenceDataSuccess$', () => {
    it('should return checkforCustomerWbsForest action when a reference data wbs is defined', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companyIndustry$').and.returnValue(of('Electrical'));
      spyOnProperty(wbsStateService, 'companyRegion$').and.returnValue(of('UK'));

      const wbsFacade = TestBed.inject(WbsFacade);
      const wbsReferenceData: WbsReferenceData = {
        forestId: 'testForestId',
        id: 'testId',
        industry: DiscriminatorIndustry.Electrical,
        region: 'US',
        treeId: 'testTreeId',
        treeName: 'testTreeName'
      };
      const selectorSpy = spyOn(wbsFacade, 'getWbsByRegionIndustryName').and.returnValue(of(wbsReferenceData));

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadReferenceDataSuccess$).toBeObservable(
        hot('a', { a: WbsActions.checkforCustomerWbsForest({ referenceTreeId: wbsReferenceData.treeId }) })
      );
      expect(selectorSpy).toHaveBeenCalledTimes(1);
    });

    it('should return wbsError action when a reference data wbs is not defined', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companyIndustry$').and.returnValue(of('Electrical'));
      spyOnProperty(wbsStateService, 'companyRegion$').and.returnValue(of('UK'));

      const wbsFacade = TestBed.inject(WbsFacade);
      const selectorSpy = spyOn(wbsFacade, 'getWbsByRegionIndustryName').and.returnValue(of(null));

      effects = TestBed.inject(WbsEffects);
      const payloadError = { message: 'Setup work breakdown for customer failed!' };

      expect(effects.loadReferenceDataSuccess$).toBeObservable(cold('a', { a: WbsActions.wbsError(payloadError) }));
      expect(selectorSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('loadNodes$', () => {
    it('should return loadNodesSuccess action with the nodes payload', () => {
      const forestId = 'testForest';
      const treeId = 'testtreeId';

      actions$ = hot('a', { a: WbsActions.loadNodes({ forestId: forestId, treeId: treeId }) });

      const nodes = [
        <any>{
          forestId: forestId,
          treeId: treeId,
          name: 'testNodeName',
          id: 'testNodeId'
        }
      ];
      const serviceResponse: TC.ServiceResponse<ListNodesResponse> = <any>{
        data: { items: nodes },
        response: <any>{ ok: true, status: 200, statusText: 'OK' }
      };
      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const listNodesSpy = spyOn(wbsOrganizerService, 'listNodes').and.returnValue(of(serviceResponse));

      effects = TestBed.inject(WbsEffects);
      const expectedNodes = [
        <any>{
          forestId: forestId,
          treeId: treeId,
          nodeName: nodes[0].name,
          nodeId: nodes[0].id
        }
      ];

      expect(effects.loadNodes$).toBeObservable(
        hot('a', { a: WbsActions.loadNodesSuccess({ payload: expectedNodes }) })
      );
      expect(listNodesSpy).toHaveBeenCalledTimes(1);
    });
  });
});
