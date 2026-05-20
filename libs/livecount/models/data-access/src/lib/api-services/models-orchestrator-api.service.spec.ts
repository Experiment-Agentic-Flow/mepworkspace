import { createSignalRHub, findHub, ISignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { ModelsOrchestratorApiService } from './models-orchestrator-api.service';
import { TestBed } from '@angular/core/testing';
import { MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { provideMockStore } from '@ngrx/store/testing';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub,
};

describe('ModelsOrchestratorApiService', () => {
  const modelsOrchestratorHubConfigStub = {
    modelsSagaHubConfig: { hubName: undefined, url: 'undefined' },
  };

  beforeEach(() => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        ModelsOrchestratorApiService,
        provideMockStore(),
        { provide: MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI, useFactory: () => modelsOrchestratorHubConfigStub },
      ],
    });
  });

  describe('createHubConnection', () => {
    it('should dispatch a createSignalRHub() action', () => {
      const service = TestBed.inject(ModelsOrchestratorApiService);

      const userId = 'userId112';
      const transactionId = 'transactionId112';
      const expectedHubConnection = {
        hubName: modelsOrchestratorHubConfigStub.modelsSagaHubConfig.hubName,
        url: `${modelsOrchestratorHubConfigStub.modelsSagaHubConfig.url}?userId=${userId}&transactionId=${transactionId}`,
        automaticReconnect: true,
        options: {
          timeout: 300000,
        } as signalR.IHttpConnectionOptions,
        type: "@ngrx/signalr/createHub",
      };

      const response = service.createHubConnection(userId, transactionId);
      expect(response).toEqual(expectedHubConnection);
    });
  });

  describe('disconnectHub', () => {
    it('should dispatch a stopSignalRHub() action and call off for events', () => {
      const modelsOrchestratorConfig = TestBed.inject(MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI);
      const hub: ISignalRHub = <any>{
        off: jest.fn(() => 'hub'),
      };

      jest.spyOn(ngrxSignalr, 'findHub').mockImplementation(() => {
        return hub;
      });

      const service = TestBed.inject(ModelsOrchestratorApiService);

      const userId = 'userId112';
      const transactionId = 'transactionId112';
      const expectedHubConnection = {
        hubName: modelsOrchestratorConfig.hubName,
        url: `${modelsOrchestratorConfig.url}?userId=${userId}&transactionId=${transactionId}`,
      };

      service.createHubConnection(userId, transactionId);
      const response = service.disconnectHub(userId);

      expect(response).toEqual(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });
  });
});
