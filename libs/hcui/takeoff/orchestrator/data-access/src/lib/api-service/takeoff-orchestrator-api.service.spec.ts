import { TestBed } from '@angular/core/testing';
import { TakeoffOrchestratorFacade } from '../+state/takeoff-orchestrator.facade';
import { MockService } from 'ng-mocks';
import { TakeoffOrchestratorApiService } from './takeoff-orchestrator-api.service';

describe('TakeoffOrchestratorApiService', () => {
  let takeoffOrchestratorFacade: TakeoffOrchestratorFacade;
  beforeEach(() => {
    takeoffOrchestratorFacade = MockService(TakeoffOrchestratorFacade, {
      createTakeoffHubConnection: () => {},
      disconnectTakeoffHub: () => {},
    });
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorApiService,
        { provide: TakeoffOrchestratorFacade, useValue: takeoffOrchestratorFacade },
      ],
    });
  });

  describe('createTakeoffHubConnection', () => {
    it('should create a takeoff hub connection', () => {
      const api = TestBed.inject(TakeoffOrchestratorApiService);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
      const takeoffOrchestratorFacadeSpy = jest.spyOn(takeoffOrchestratorFacade, 'createTakeoffHubConnection');
      api.createTakeoffHubConnection('1', '1');

      expect(takeoffOrchestratorFacadeSpy).toHaveBeenCalled();
    });
  });

  describe('disconnectTakeoffHub', () => {
    it('should disconnect a takeoff hub connection', () => {
      const api = TestBed.inject(TakeoffOrchestratorApiService);
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
      const takeoffOrchestratorFacadeSpy = jest.spyOn(takeoffOrchestratorFacade, 'disconnectTakeoffHub');
      api.disconnectTakeoffHub('1', '1');

      expect(takeoffOrchestratorFacadeSpy).toHaveBeenCalled();
    });
  });
});
