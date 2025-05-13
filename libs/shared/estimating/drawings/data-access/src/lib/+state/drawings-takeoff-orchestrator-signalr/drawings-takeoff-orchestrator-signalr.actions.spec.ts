import * as TakeoffHubActions from './drawings-takeoff-orchestrator-signalr.actions';

describe('Takeoff Hub SignalR Actions', () => {
  describe('createTakeoffHubConnection', () => {
    it('should create an action with the correct type and props', () => {
      const props = {
        estimateId: 'est-123',
        userId: 'user-abc',
        transactionId: 'txn-xyz-789',
      };

      const action = TakeoffHubActions.createTakeoffHubConnection(props);

      expect(action.type).toBe("[Drawings TakeoffOrchestrator] Takeoff Orchestrator Hub Created",);
      expect(action.estimateId).toBe(props.estimateId);
      expect(action.userId).toBe(props.userId);
      expect(action.transactionId).toBe(props.transactionId);
      
      const { type, ...actionProps } = action;
      expect(actionProps).toEqual(props);
    });
  });

  describe('disconnectTakeoffHub', () => {
    it('should create an action with the correct type and props', () => {
      const props = {
        estimateId: 'est-456',
        userId: 'user-def',
        transactionId: 'txn-uvw-123',
      };

      const action = TakeoffHubActions.disconnectTakeoffHub(props);

      expect(action.type).toBe('[Drawings TakeoffOrchestrator] Takeoff Orchestrator Hub Disconnected');
      expect(action.estimateId).toBe(props.estimateId);
      expect(action.userId).toBe(props.userId);
      expect(action.transactionId).toBe(props.transactionId);

      const { type, ...actionProps } = action;
      expect(actionProps).toEqual(props);
    });
  });
});
