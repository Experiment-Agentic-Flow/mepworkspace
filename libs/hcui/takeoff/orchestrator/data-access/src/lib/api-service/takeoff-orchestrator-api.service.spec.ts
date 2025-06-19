import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { TakeoffOrchestratorApiService } from './takeoff-orchestrator-api.service';
import { ISignalRHub, createSignalRHub, stopSignalRHub, findHub } from 'ngrx-signalr-core';
import { provideMockStore } from '@ngrx/store/testing';
import { TakeoffOrchestratorFacade } from '../+state/takeoff-orchestrator.facade';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';
import { startDeleteTakeoff, unlinkLineItemAnnotation } from '../+state/takeoff-orchestrator.actions';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub,
};

describe('TakeoffOrchestratorApiService', () => {
  const takeoffOrchestratorHubConfigStub = {
    takeoffSagaHubConfig: { hubName: undefined, url: 'undefined' },
  };
  const takeoffOrchestratorFacadeStub = {
    updateTakeoffByScaleChange: jest.fn(),
    startDeleteTakeoff: jest.fn(),
    unlinkLineItemAnnotation: jest.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorApiService,
        provideMockStore(),
        { provide: TAKEOFF_SAGA_HUB_HOST_URI_BASE, useFactory: () => takeoffOrchestratorHubConfigStub },
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacadeStub },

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

  describe('updateTakeoffByScaleChange', () => {
    it('should call updateTakeoffByScaleChange() from the facade', () => {
      const takeoffOrchestratorApi = TestBed.inject(TakeoffOrchestratorApiService);
      const drawingId = 'drawingId';
      const scaleMultiplierRatio = 1;
      const newScale = <Scale>{
        id: 'scaleId',
      };
      const estimateId = 'estimateId';

      takeoffOrchestratorApi.updateTakeoffByScaleChange(estimateId, newScale, drawingId, scaleMultiplierRatio);

      expect(takeoffOrchestratorFacadeStub.updateTakeoffByScaleChange).toHaveBeenCalledWith({
        estimateId,
        newScale,
        drawingId,
        scaleMultiplierRatio,
      });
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
});
