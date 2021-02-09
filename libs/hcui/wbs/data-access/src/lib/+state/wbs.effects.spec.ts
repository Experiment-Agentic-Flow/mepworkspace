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
import { DiscriminatorIndustry, EstimationSettings, Region } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from './wbs.facade';
import { WbsStateService } from '../application-services/wbs-state.service';
import { ListNodesResponse, NodeResponse } from 'trimble-connect-sdk';
import { using } from 'jasmine-test-cases';
import { WbsNode } from '../models/wbs-node';
import { LogsFacade } from '@hcworkspace/logger';

describe('WbsEffects', () => {
  let actions$: Observable<any>;
  let effects: WbsEffects;
  let organizerServiceStub: WbsOrganizerService = <any>{
    createCustomerForest() {},
    listNodes() {},
    createNode() {}
  };

  const wbsConfig: WbsConfig = <any>{};

  const logsFacadeStub = <any>{
    saveLog() {}
  };

  let wbsServiceStub: WbsService = <any>{
    loadReferenceData() {}
  };

  const wbsFacade: WbsFacade = <any>{
    getWbsReferenceData() {
      return of();
    }
  };

  const wbsStateService: WbsStateService = <any>{
    get companySettings$() {
      return EMPTY;
    },
    estimateRegion$: EMPTY,
    estimateIndustry$: EMPTY
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        WbsEffects,
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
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
      actions$ = of(WbsActions.createCustomerWbsForest({ customerId: 'testForestId', referenceTreeIdList: [''] }));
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

    it('should dispatch wbsSetupError action when response.ok is false ', () => {
      actions$ = of(WbsActions.createCustomerWbsForest({ customerId: 'testForestId', referenceTreeIdList: [''] }));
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
        expect(res).toEqual(WbsActions.wbsSetupError(payloadError));
      });
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch wbsSetupError action when there is an error from WbsOrganizerService', () => {
      actions$ = of(WbsActions.createCustomerWbsForest({ customerId: 'testForestId', referenceTreeIdList: [''] }));
      organizerServiceStub = TestBed.inject(WbsOrganizerService);

      const serviceSpy = spyOn(organizerServiceStub, 'createCustomerForest').and.returnValue(cold('#', {}, 'error'));

      const payloadError = { message: 'Create Customer Wbs Forest request failed!', error: 'error' };

      effects = TestBed.inject(WbsEffects);

      const result = [];
      effects.createCustomerForest$.subscribe(res => {
        result.push(res);
        expect(res).toEqual(WbsActions.wbsSetupError(payloadError));
      });
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('wbsSetupError$', () => {
    using
      .cases([{ message: 'error message', error: { message: 'error-stack' } }], [{ message: 'error message' }])
      .it('should redirect to /apiError and call saveLog() when wbsSetupError action is dispatched ', payloadError => {
        const router = TestBed.inject(Router);
        const routerSpy = spyOn(router, 'navigate');

        const logsFacade = TestBed.inject(LogsFacade);
        const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

        actions$ = hot('a', { a: WbsActions.wbsSetupError(payloadError) });

        effects = TestBed.inject(WbsEffects);

        expect(effects.wbsSetupError$).toBeObservable(actions$);
        expect(routerSpy).toHaveBeenCalledWith(['apiError']);
        expect(logsFacadeSpy).toHaveBeenCalledWith(`${payloadError.message}: ${payloadError.error?.message}`, 'error');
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

      expect(effects.loadReferenceData$).toBeObservable(cold('a', { a: WbsActions.wbsSetupError(payloadError) }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('checkforCustomerWbsForest$', () => {
    it('should dispatch [Wbs] Create Customer Wbs Forest on checkforCustomerWbsForest action when wbsForestId is null', () => {
      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(<any>{ tenant: '12345678' }));
      const referenceTreeId = '12';

      actions$ = hot('a', { a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdList: [referenceTreeId] }) });

      const subject: WbsEffects = TestBed.inject(WbsEffects);

      expect(subject.checkForCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.createCustomerWbsForest({ customerId: '12345678', referenceTreeIdList: [referenceTreeId] })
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

      actions$ = hot('a', { a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdList: [referenceTreeId] }) });

      const subject: WbsEffects = TestBed.inject(WbsEffects);

      expect(subject.checkForCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: WbsActions.setCustomerForest({
            forestId: estimationSettings.wbsForestId,
            referenceTreeIdList: [referenceTreeId]
          })
        })
      );
    });
  });

  describe('loadReferenceDataSuccess$', () => {
    it('should return checkforCustomerWbsForest action when a reference data wbs is defined', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess([]) });

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(
        of(<any>{ industry: 'Electrical', region: 'UK' })
      );

      const wbsFacade = TestBed.inject(WbsFacade);
      const wbsReferenceData: WbsReferenceData = {
        forestId: 'testForestId',
        id: 'testId',
        industry: DiscriminatorIndustry.Electrical,
        region: 'US',
        treeId: 'testTreeId',
        treeName: 'testTreeName'
      };
      const selectorSpy = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(wbsReferenceData));

      effects = TestBed.inject(WbsEffects);

      expect(effects.loadReferenceDataSuccess$).toBeObservable(
        hot('a', { a: WbsActions.checkForCustomerWbsForest({ referenceTreeIdList: [wbsReferenceData.treeId] }) })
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
      const selectorSpy = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(null));

      effects = TestBed.inject(WbsEffects);
      const payloadError = { message: 'Setup work breakdown for customer failed!' };

      expect(effects.loadReferenceDataSuccess$).toBeObservable(cold('a', { a: WbsActions.wbsSetupError(payloadError) }));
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
        <WbsNode>{
          forestId: nodes[0].forestId,
          treeId: nodes[0].treeId,
          nodeName: nodes[0].name,
          id: nodes[0].id
        }
      ];

      expect(effects.loadNodes$).toBeObservable(
        hot('a', { a: WbsActions.loadNodesSuccess({ payload: expectedNodes }) })
      );
      expect(listNodesSpy).toHaveBeenCalledTimes(1);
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

      const expectedNode: WbsNode = <WbsNode>{
        forestId: estimationSettings.wbsForestId,
        treeId: wbsReferenceData.treeId,
        id: null,
        nodeName: 'nodeName',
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

      effects = TestBed.inject(WbsEffects);

      expect(effects.prepareNodeCreation$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));
      expect(selectorSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith(
        `Reference data not found for region=${region} and industry=${industry}!`,
        'error'
      );
    });
  });

  describe('createNode$', () => {
    it('should return createNodeSuccess action with the node payload when result response is OK', () => {
      const wbsNode: WbsNode = <WbsNode>{
        forestId: 'forestId',
        treeId: 'treeId',
        id: null,
        nodeName: 'nodeName',
      };
      const nodeId = '1235-5467';
      const serviceResponse: TC.ServiceResponse<NodeResponse> = <any>{
        data: { forestId: wbsNode.forestId, treeId: wbsNode.treeId, name: wbsNode.nodeName, id: nodeId },
        response: <any>{ ok: true, status: 200, statusText: 'OK' },
      };

      const wbsOrganizerService = TestBed.inject(WbsOrganizerService);
      const createNodeSpy = spyOn(wbsOrganizerService, 'createNode').and.returnValue(of(serviceResponse));

      actions$ = hot('a', { a: WbsActions.createNode({ node: wbsNode }) });

      effects = TestBed.inject(WbsEffects);

      const expectedNode = wbsNode;
      expectedNode.id = nodeId;

      expect(effects.createNode$).toBeObservable(hot('a', { a: WbsActions.createNodeSuccess({ node: expectedNode }) }));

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

      effects = TestBed.inject(WbsEffects);

      expect(effects.createNode$).toBeObservable(hot('a', { a: WbsActions.wbsError() }));

      expect(createNodeSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith(
        `Create Node request failed! ${serviceResponse.response.status} ${serviceResponse.response.statusText}`,
        'error'
      );
    });
  });
});
