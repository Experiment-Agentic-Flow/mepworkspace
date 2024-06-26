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
    spyOnAllFunctions(takeoffOrchestratorFacade);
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
      api.createTakeoffHubConnection('1', '1');
      expect(takeoffOrchestratorFacade.createTakeoffHubConnection).toHaveBeenCalled();
    });
  });

  describe('disconnectTakeoffHub', () => {
    it('should disconnect a takeoff hub connection', () => {
      const api = TestBed.inject(TakeoffOrchestratorApiService);
      api.disconnectTakeoffHub('1', '1');
      expect(takeoffOrchestratorFacade.disconnectTakeoffHub).toHaveBeenCalled();
    });
  });
});
