import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';

describe('TakeoffOrchestrator Actions', () => {
  it('should return takeoffOrchestratorConnected action', () => {
    expect(TakeoffOrchestratorActions.takeoffOrchestratorConnected().type).toBe(
      '[TakeoffOrchestrator] Takeoff Orchestrator Connected'
    );
  });

  it('should return takeoffOrchestratorDisconnected action', () => {
    expect(TakeoffOrchestratorActions.takeoffOrchestratorDisconnected().type).toBe(
      '[TakeoffOrchestrator] Takeoff Orchestrator Disconnected'
    );
  });

  it('should return takeoffCreated action', () => {
    expect(TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation: undefined }).type).toBe(
      '[TakeoffOrchestrator] Takeoff Created'
    );
  });

  it('should return takeoffError action', () => {
    expect(TakeoffOrchestratorActions.takeoffError({ takeoffErrorInformation: undefined }).type).toBe(
      '[TakeoffOrchestrator] Takeoff Error'
    );
  });

  it('should return saveTakeoff action', () => {
    expect(
      TakeoffOrchestratorActions.saveTakeoff({
        annotationGroup: {} as any,
        lineItems: [{} as any],
      }).type
    ).toBe('[TakeoffOrchestrator] Save Takeoff');
  });

  it('should return unlinkAnnotation action', () => {
    expect(
      TakeoffOrchestratorActions.unlinkLineItemsAnnotation({
        unlinkItem: {
          estimateLineItemId: 'estimateLineItemId',
          annotationGroupId: 'annoationGroupId',
          estimateId: 'estimateId',
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Unlink Line Items Annotation');
  });

  it('should return unlinkAnnotationSuccess action', () => {
    expect(TakeoffOrchestratorActions.unlinkLineItemsAnnotationSuccess({ unlinkInformation: { success: true } }).type).toBe(
      '[TakeoffOrchestrator] Unlink Line Items Annotation Success'
    );
  });

  it('should return unlinkAnnotationFailed action', () => {
    expect(TakeoffOrchestratorActions.unlinkAnnotationFailed().type).toBe(
      '[TakeoffOrchestrator] Unlink Annotation Failed'
    );
  });

  it('should return unlinkAnnotationCompleted action', () => {
    expect(TakeoffOrchestratorActions.unlinkAnnotationCompleted().type).toBe(
      '[TakeoffOrchestrator] Unlink Annotation Completed'
    );
  });
});
