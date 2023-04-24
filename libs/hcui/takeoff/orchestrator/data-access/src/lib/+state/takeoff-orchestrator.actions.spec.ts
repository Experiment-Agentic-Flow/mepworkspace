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

  it('should return startDeleteTakeoff action', () => {
    expect(
      TakeoffOrchestratorActions.startDeleteTakeoff({
        deleteItem: {
          estimateLineItemId: 'estimateLineItemId',
          annotationGroupId: 'annotationGroupId',
          estimateId: 'estimateId',
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Start Delete Takeoff');
  });

  it('should return deleteTakeoff action', () => {
    expect(
      TakeoffOrchestratorActions.deleteTakeoff({
        deleteItem: {
          estimateLineItemIdList: ['estimateLineItemId'],
          annotationGroupId: 'annoationGroupId',
          estimateId: 'estimateId',
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Delete Takeoff');
  });

  it('should return deleteTakeoffSuccess action', () => {
    expect(
      TakeoffOrchestratorActions.deleteTakeoffSuccess({
        deleteInformation: { success: true, annotationGroupId: 'test_id1' },
      }).type
    ).toBe('[TakeoffOrchestrator] Delete Takeoff Success');
  });

  it('should return deleteTakeoffFailed action', () => {
    expect(TakeoffOrchestratorActions.deleteTakeoffFailed().type).toBe('[TakeoffOrchestrator] Delete Takeoff Failed');
  });

  it('should return deleteTakeoffCompleted action', () => {
    expect(TakeoffOrchestratorActions.deleteTakeoffCompleted().type).toBe(
      '[TakeoffOrchestrator] Delete Takeoff Completed'
    );
  });

  describe('LinkAnnotation actions', () => {
    it('should return linkAnnotation action', () => {
      expect(
        TakeoffOrchestratorActions.linkLineItemsAnnotation({
          linkItem: {
            annotationGroupId: 'annoationGroupId',
            count: 3,
            estimateId: 'estimateId',
            estimateLineItemId: 'estimateLineItemId',
            length: 0
          },
        }).type
      ).toBe('[TakeoffOrchestrator] Link Line Items Annotation');
    });
  
    it('should return linkAnnotationSuccess action', () => {
      expect(TakeoffOrchestratorActions.linkLineItemsAnnotationSuccess({ linkInformation: { success: true } }).type).toBe(
        '[TakeoffOrchestrator] Link Line Items Annotation Success'
      );
    });
  
    it('should return linkAnnotationFailed action', () => {
      expect(TakeoffOrchestratorActions.linkAnnotationFailed().type).toBe(
        '[TakeoffOrchestrator] Link Annotation Failed'
      );
    });
  
    it('should return linkAnnotationCompleted action', () => {
      expect(TakeoffOrchestratorActions.linkAnnotationCompleted().type).toBe(
        '[TakeoffOrchestrator] Link Annotation Completed'
      );
    });
  });
});
