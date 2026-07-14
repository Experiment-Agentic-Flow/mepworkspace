import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { createSignalRHub, findHub, ISignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { EMPTY, of } from 'rxjs';
import * as TakeoffOrchestratorActions from '../+state/takeoff-orchestrator.actions';
import { TakeoffOrchestratorFacade } from '../+state/takeoff-orchestrator.facade';
import { TakeoffOrchestratorApiService } from './takeoff-orchestrator-api.service';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub,
};

describe('TakeoffOrchestratorApiService', () => {
  const takeoffOrchestratorHubConfigStub = {
    takeoffSagaHubConfig: { hubName: undefined, url: 'undefined' },
  };
  let takeoffOrchestratorFacade: TakeoffOrchestratorFacade;

  beforeEach(() => {
    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade, {
      get linkErrorInformation$() {
        return EMPTY;
      },
      get unlinkErrorInformation$() {
        return EMPTY;
      },
    });
    spyOnAllFunctions(takeoffOrchestratorFacade);

    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorApiService,
        provideMockStore(),
        { provide: TAKEOFF_SAGA_HUB_HOST_URI_BASE, useFactory: () => takeoffOrchestratorHubConfigStub },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade },
      ],
    });
  });

  describe('createTakeoffHubConnection', () => {
    it('should dispatch a createSignalRHub() action', () => {
      jest.spyOn(ngrxSignalr, 'createSignalRHub');
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn();
      const api = TestBed.inject(TakeoffOrchestratorApiService);

      const estimateId = '112';
      const userId = 'userId112';
      const transactionId = 'transactionId112';
      api.createTakeoffHubConnection(estimateId, userId, transactionId);

      const expectedHubConnection = {
        hubName: takeoffOrchestratorHubConfigStub.takeoffSagaHubConfig.hubName,
        url: `${takeoffOrchestratorHubConfigStub.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
        automaticReconnect: true,
      };

      expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
    });
  });

  describe('disconnectTakeoffHub', () => {
    it('should dispatch a stopSignalRHub() action and call off for events', () => {
      const takeoffOrchestratorConfig = TestBed.inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE);
      jest.spyOn(ngrxSignalr, 'stopSignalRHub');

      const hub: ISignalRHub = <any>{
        off: jest.fn(() => 'hub'),
      };

      jest.spyOn(ngrxSignalr, 'findHub').mockImplementation(() => {
        return hub;
      });

      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn();
      const api = TestBed.inject(TakeoffOrchestratorApiService);

      const estimateId = '112';
      const userId = 'userId112';
      const transactionId = 'transactionId112';
      api.disconnectTakeoffHub(estimateId, userId, transactionId);

      const expectedHubConnection = {
        hubName: takeoffOrchestratorConfig.hubName,
        url: `${takeoffOrchestratorConfig.url}?estimateId=${estimateId}&userId=${userId}&transactionId=${transactionId}`,
      };
      expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });
  });

  describe('startDeleteTakeoff', () => {
    it('should call startDeleteTakeoff() from the facade', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApiService);
      const deleteItems = {
        estimateLineItemIdList: ['item1', 'item2'],
        annotationGroupIdList: ['group1'],
        estimateId: 'estimateId',
      };

      takeoffOrchestratorApi.startDeleteTakeoff(deleteItems);

      expect(takeoffOrchestratorFacade.startDeleteTakeoff).toHaveBeenCalledWith(deleteItems);
    });
  });

  describe('unlinkLineItemAnnotation', () => {
    it('should call unlinkLineItemAnnotation() from the facade', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApiService);
      const unlinkItem = {
        estimateLineItemId: 'item1',
        estimateId: 'estimateId',
        annotationGroupId: 'group1',
      };

      takeoffOrchestratorApi.unlinkLineItemAnnotation(unlinkItem);

      expect(takeoffOrchestratorFacade.unlinkLineItemAnnotation).toHaveBeenCalledWith(unlinkItem);
    });
  });

  describe('linkLineItemAnnotation', () => {
    it('should call linkLineItemAnnotation() from the facade', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApiService);
      const linkItem = {
        estimateLineItemId: 'item1',
        measurementId: 'measurement1',
        count: 1,
        length: 1,
        estimateId: 'estimateId',
        itemDescription: 'description',
        annotationSourceName: 'sourceName',
        drawingId: 'drawingId',
        annotationGroupsToSave: [],
      };

      takeoffOrchestratorApi.linkLineItemAnnotation(linkItem);

      expect(takeoffOrchestratorFacade.linkLineItemAnnotation).toHaveBeenCalledWith(linkItem);
    });
  });

  describe('setTakeoffAnnotationGroups', () => {
    it('should call setTakeoffAnnotationGroups() from the facade', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApiService);
      const annotationGroups = [
        {
          id: 'group-1',
          annotations: [],
          drawingId: 'drawing-1',
          estimateLineItemId: 'item-1',
          estimateId: 'est-1',
          order: 1,
        },
        {
          id: 'group-2',
          annotations: [],
          drawingId: 'drawing-2',
          estimateLineItemId: 'item-2',
          estimateId: 'est-1',
          order: 2,
        },
      ] as TakeoffAnnotationGroup[];

      takeoffOrchestratorApi.setTakeoffAnnotationGroups(annotationGroups);

      expect(takeoffOrchestratorFacade.setTakeoffAnnotationGroups).toHaveBeenCalledWith(annotationGroups);
    });

    it('should call setTakeoffAnnotationGroups() with empty array', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApiService);
      const annotationGroups = [];

      takeoffOrchestratorApi.setTakeoffAnnotationGroups(annotationGroups);

      expect(takeoffOrchestratorFacade.setTakeoffAnnotationGroups).toHaveBeenCalledWith(annotationGroups);
    });
  });

  describe('linkErrorInformation$', () => {
    it('should map linkErrorInformation$ to undefined', (done) => {
      jest.spyOn(takeoffOrchestratorFacade, 'linkErrorInformation$', 'get').mockReturnValue(
        of({
          type: '[TakeoffOrchestrator] Link LineItem Annotation Failed',
          linkErrorInformation: { errorMessage: 'test error' },
        } as any)
      );

      const api = TestBed.inject(TakeoffOrchestratorApiService);

      api.linkErrorInformation$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });
  });

  describe('unlinkErrorInformation$', () => {
    it('should map unlinkErrorInformation$ to undefined', (done) => {
      jest.spyOn(takeoffOrchestratorFacade, 'unlinkErrorInformation$', 'get').mockReturnValue(
        of({
          type: '[TakeoffOrchestrator] Unlink Annotation Failed',
          unlinkErrorInformation: { errorMessage: 'test error' },
        } as any)
      );

      const api = TestBed.inject(TakeoffOrchestratorApiService);

      api.unlinkErrorInformation$.subscribe((result) => {
        expect(result).toBeUndefined();
        done();
      });
    });
  });
});
