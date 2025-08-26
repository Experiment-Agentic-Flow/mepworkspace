import { TestBed } from '@angular/core/testing';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { createSignalRHub, findHub, ISignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { of, ReplaySubject } from 'rxjs';
import * as TakeoffOrchestratorActions from '../+state/takeoff-orchestrator.actions';
import { TakeoffOrchestratorFacade } from '../+state/takeoff-orchestrator.facade';
import { TakeoffOrchestratorApiService } from './takeoff-orchestrator-api.service';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub,
};

describe('TakeoffOrchestratorApiService', () => {
  let actions$: ReplaySubject<any>;
  const takeoffOrchestratorHubConfigStub = {
    takeoffSagaHubConfig: { hubName: undefined, url: 'undefined' },
  };
  const takeoffOrchestratorFacadeStub = {
    updateTakeoffByScaleChange: jest.fn(),
    startDeleteTakeoff: jest.fn(),
    unlinkLineItemAnnotation: jest.fn(),
    isChangeScaleInProgress$: of(false),
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorApiService,
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: TAKEOFF_SAGA_HUB_HOST_URI_BASE, useFactory: () => takeoffOrchestratorHubConfigStub },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacadeStub },
      ],
    });
  });

  describe('isChangeScaleInProgress$', () => {
    it('should expose isChangeScaleInProgress$ from the facade', () => {
      const initialValue = false;
      const mockObservable = of(initialValue);

      takeoffOrchestratorFacadeStub.isChangeScaleInProgress$ = mockObservable;

      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApiService);

      let resultValues: boolean[] = [];
      takeoffOrchestratorApi.isChangeScaleInProgress$.subscribe((value) => {
        resultValues.push(value);
      });

      expect(resultValues[0]).toBe(initialValue);
    });

    it('should update when facade observable changes', () => {
      const changedValue = true;
      const mockObservable = of(changedValue);
      takeoffOrchestratorFacadeStub.isChangeScaleInProgress$ = mockObservable;

      const updatedApi = TestBed.inject(TakeoffOrchestratorApiService);

      let updatedValues: boolean[] = [];
      updatedApi.isChangeScaleInProgress$.subscribe((value) => {
        updatedValues.push(value);
      });

      expect(updatedValues[0]).toBe(changedValue);
    });

    it('should reflect the same observable instance from the facade', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApiService);
      const facade = TestBed.inject(TakeoffOrchestratorFacade);

      expect(takeoffOrchestratorApi.isChangeScaleInProgress$).toBe(facade.isChangeScaleInProgress$);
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

      expect(takeoffOrchestratorFacadeStub.startDeleteTakeoff).toHaveBeenCalledWith(deleteItems);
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

      expect(takeoffOrchestratorFacadeStub.unlinkLineItemAnnotation).toHaveBeenCalledWith(unlinkItem);
    });
  });

  describe('updateTakeoffByScaleChangeSuccess$', () => {
    it('should map updateTakeoffByScaleChangeSuccess action to drawingId', (done) => {
      const api = TestBed.inject(TakeoffOrchestratorApiService);
      const mockDrawingId = 'mockDrawing123';

      api.updateTakeoffByScaleChangeSuccess$.subscribe((result) => {
        expect(result).toEqual({ drawingId: mockDrawingId });
        done();
      });

      actions$.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
          updateInformation: {
            drawingId: mockDrawingId,
            newScale: null,
          },
        })
      );
    });
  });

  describe('updateTakeoffSuccess$', () => {
    it('should map updateTakeoffSuccess action to updateTakeoffSuccess$ observable', (done) => {
      const api = TestBed.inject(TakeoffOrchestratorApiService);
      const mockEstimateLineItemIds = ['item1', 'item2'];

      api.updateTakeoffSuccess$.subscribe((result) => {
        expect(result).toEqual({ estimateLineItemIds: mockEstimateLineItemIds });
        done();
      });

      actions$.next(
        TakeoffOrchestratorEvents.updateTakeoffSuccess({
          annotationGroupSaveObjects: null,
          estimateLineItemIds: mockEstimateLineItemIds,
        })
      );
    });
  });
});
