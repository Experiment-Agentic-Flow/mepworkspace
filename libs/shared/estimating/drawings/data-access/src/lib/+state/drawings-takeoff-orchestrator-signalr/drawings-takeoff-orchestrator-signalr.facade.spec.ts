import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as TakeoffHubActions from './drawings-takeoff-orchestrator-signalr.actions'; // Adjust path as needed
import { DrawingsTakeoffOrchestratorSignalRFacade } from './drawings-takeoff-orchestrator-signalr.facade'; // Adjust path as needed

describe('DrawingsTakeoffOrchestratorSignalRFacade', () => {
  let facade: DrawingsTakeoffOrchestratorSignalRFacade;
  let store: MockStore<any>;

  const initialState = {};
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DrawingsTakeoffOrchestratorSignalRFacade, provideMockStore({ initialState })],
    });

    facade = TestBed.inject(DrawingsTakeoffOrchestratorSignalRFacade);
    store = TestBed.inject(Store) as MockStore<any>;
    jest.spyOn(store, 'dispatch');
  });

  describe('createTakeoffHubConnection', () => {
    it('should dispatch createTakeoffHubConnection action with correct parameters', () => {
      const estimateId = 'est-001';
      const userId = 'user-001';
      const transactionId = 'txn-001';

      const expectedAction = TakeoffHubActions.createTakeoffHubConnection({
        estimateId,
        userId,
        transactionId,
      });

      facade.createTakeoffHubConnection(estimateId, userId, transactionId);

      expect(store.dispatch).toHaveBeenCalledTimes(1);
      expect(store.dispatch).toHaveBeenCalledWith(expectedAction);
    });
  });

  describe('disconnectTakeoffHub', () => {
    it('should dispatch disconnectTakeoffHub action with correct parameters', () => {
      const estimateId = 'est-002';
      const userId = 'user-002';
      const transactionId = 'txn-002';

      const expectedAction = TakeoffHubActions.disconnectTakeoffHub({
        estimateId,
        userId,
        transactionId,
      });

      facade.disconnectTakeoffHub(estimateId, userId, transactionId);

      expect(store.dispatch).toHaveBeenCalledTimes(1);
      expect(store.dispatch).toHaveBeenCalledWith(expectedAction);
    });
  });
});
