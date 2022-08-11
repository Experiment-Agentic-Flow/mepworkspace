import { TakeoffOrchestratorConfig } from './../config/takeoff-orchestrator.config';
import { TakeoffOrchestratorFacade, ngrxSignalr } from './takeoff-orchestrator.facade';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';

describe('Service: TakeoffOrchestrator', () => {
  const configStub = {
    takeoffSagaHubConfig: { hubName: '', url: '' },
  } as TakeoffOrchestratorConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorFacade,
        provideMockStore(),
        { provide: TakeoffOrchestratorConfig, useFactory: () => configStub },
      ],
    });
  });

  it('createTakeoffHubConnection() should dispatch a createSignalRHub() action', () => {
    const takeoffOrchestratorConfig: TakeoffOrchestratorConfig = TestBed.inject(TakeoffOrchestratorConfig);
    takeoffOrchestratorConfig.takeoffSagaHubConfig = {
      url: 'test_url',
      hubName: 'createTakeoffTest',
    };
    spyOn(ngrxSignalr, 'createSignalRHub').and.callThrough();
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const estimateId = '112';
    subject.createTakeoffHubConnection(estimateId);

    const expectedHubConnection = {
      hubName: takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
      url: takeoffOrchestratorConfig.takeoffSagaHubConfig.url + `?estimateId=${estimateId}`,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
  });

  it('disconnectTakeoffHub() should dispatch a stopSignalRHub() action', () => {
    const takeoffOrchestratorConfig: TakeoffOrchestratorConfig = TestBed.inject(TakeoffOrchestratorConfig);
    takeoffOrchestratorConfig.takeoffSagaHubConfig = {
      url: 'test_url',
      hubName: 'createTakeoffTest',
    };
    spyOn(ngrxSignalr, 'stopSignalRHub').and.callThrough();
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const estimateId = '112';
    subject.disconnectTakeoffHub(estimateId);

    const expectedHubConnection = {
      hubName: takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
      url: takeoffOrchestratorConfig.takeoffSagaHubConfig.url + `?estimateId=${estimateId}`,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
  });
});
