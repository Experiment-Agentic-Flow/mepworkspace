import { TAKEOFF_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { TakeoffOrchestratorApiService } from './takeoff-orchestrator-api.service';
import { ISignalRHub, createSignalRHub, stopSignalRHub, findHub } from 'ngrx-signalr-core';
import { provideMockStore } from '@ngrx/store/testing';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub,
};

describe('TakeoffOrchestratorApiService', () => {
  const takeoffOrchestratorHubConfigStub = {
    takeoffSagaHubConfig: { hubName: undefined, url: 'undefined' },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorApiService,
        provideMockStore(),
        { provide: TAKEOFF_SAGA_HUB_HOST_URI_BASE, useFactory: () => takeoffOrchestratorHubConfigStub },
      ],
    });
  });

  describe('createTakeoffHubConnection', () => {
    it('should dispatch a createSignalRHub() action', () => {
      spyOn(ngrxSignalr, 'createSignalRHub').and.callThrough();
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const api = TestBed.inject(TakeoffOrchestratorApiService);
  
      const estimateId = '112';
      const userId = 'userId112';
      api.createTakeoffHubConnection(estimateId, userId);
  
      const expectedHubConnection = {
        hubName: takeoffOrchestratorHubConfigStub.takeoffSagaHubConfig.hubName,
        url: `${takeoffOrchestratorHubConfigStub.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
        automaticReconnect: true,
      };

      expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
    });
  });

  describe('disconnectTakeoffHub', () => {
    it('should dispatch a stopSignalRHub() action and call off for events', () => {
      const takeoffOrchestratorConfig = TestBed.inject(TAKEOFF_SAGA_HUB_HOST_URI_BASE);
      spyOn(ngrxSignalr, 'stopSignalRHub').and.callThrough();
  
      const hub: ISignalRHub = <any>{
        off: jasmine.createSpy('hub').and.callThrough(),
      };

      spyOn(ngrxSignalr, 'findHub').and.callFake(() => {
        return hub;
      });
  
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jasmine.createSpy('dispatch');
      const api = TestBed.inject(TakeoffOrchestratorApiService);
  
      const estimateId = '112';
      const userId = 'userId112';
      api.disconnectTakeoffHub(estimateId, userId);
  
      const expectedHubConnection = {
        hubName: takeoffOrchestratorConfig.hubName,
        url: `${takeoffOrchestratorConfig.url}?estimateId=${estimateId}&userId=${userId}`,
      };
      expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
    });
  });
});
