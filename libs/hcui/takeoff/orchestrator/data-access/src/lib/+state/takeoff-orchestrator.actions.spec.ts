import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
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

  it('should return createLineItemsAnnotations action', () => {
    expect(
      TakeoffOrchestratorActions.createLineItemsAnnotations({
        annotationGroup: {} as any,
        lineItems: [{} as any],
      }).type
    ).toBe('[TakeoffOrchestrator] Create Line Items Annotations');
  });

  it('should return unlinkLineItemAnnotation action', () => {
    expect(
      TakeoffOrchestratorActions.unlinkLineItemAnnotation({
        unlinkItem: {
          annotationGroupId: 'annotationGroupId',
          estimateLineItemId: 'estimateLineItemId',
          estimateId: 'estimateId',
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Unlink Line Item Annotation');
  });

  it('should return unlinkLineItemAnnotationSuccess action', () => {
    expect(
      TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
        unlinkInformation: { success: true, estimateLineItemId: 'estimateLineItemId' },
      }).type
    ).toBe('[TakeoffOrchestrator] Unlink Line Item Annotation Success');
  });

  it('should return unlinkAnnotationFailed action', () => {
    expect(
      TakeoffOrchestratorActions.unlinkAnnotationFailed({ unlinkErrorInformation: { errorMessage: 'My error' } }).type
    ).toBe('[TakeoffOrchestrator] Unlink Annotation Failed');
  });

  it('should return unlinkLineItemAnnotationCompleted action', () => {
    expect(TakeoffOrchestratorActions.unlinkLineItemAnnotationCompleted().type).toBe(
      '[TakeoffOrchestrator] Unlink Line Item Annotation Completed'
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
    expect(
      TakeoffOrchestratorActions.deleteTakeoffFailed({
        deleteErrorInformation: { errorMessage: 'error', annotationGroupId: 'groupId' },
      }).type
    ).toBe('[TakeoffOrchestrator] Delete Takeoff Failed');
  });

  it('should return deleteTakeoffCompleted action', () => {
    expect(TakeoffOrchestratorActions.deleteTakeoffCompleted().type).toBe(
      '[TakeoffOrchestrator] Delete Takeoff Completed'
    );
  });

  it('should return showLinkLineItemSnackbar action', () => {
    expect(
      TakeoffOrchestratorActions.showLinkLineItemSnackbar({
        itemDescription: null,
        selectedLineItemId: '',
        lineItemType: AnnotationGroupType.manualCountTakeoff,
      }).type
    ).toBe('[TakeoffOrchestrator] Show Link Line Item Snackbar');
  });

  it('should return deleteLineItem action', () => {
    expect(
      TakeoffOrchestratorActions.deleteLineItem({
        estimateLineItemId: 'testID',
        estimateLineItemDescription: 'testDescr',
      }).type
    ).toBe('[TakeoffOrchestrator] Delete LineItem');
  });

  describe('LinkLineItemAnnotation actions', () => {
    it('should return linkLineItemAnnotation action', () => {
      expect(
        TakeoffOrchestratorActions.linkLineItemAnnotation({
          linkItem: {
            annotationGroupId: 'annotationGroupId',
            count: 3,
            estimateId: 'estimateId',
            estimateLineItemId: 'estimateLineItemId',
            length: 0,
            itemDescription: 'itemDescription',
            annotationSourceName: 'recepticle',
          },
        }).type
      ).toBe('[TakeoffOrchestrator] Link LineItem Annotation');
    });

    it('should return linkLineItemAnnotationSuccess action', () => {
      expect(
        TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({
          linkInformation: {
            success: true,
            estimateLineItemId: 'estimateLineItemId',
            annotationGroupId: 'annotationGroupId',
            itemDescription: 'itemDescription',
          },
        }).type
      ).toBe('[TakeoffOrchestrator] Link LineItem Annotation Success');
    });

    it('should return linkLineItemAnnotationFailed action', () => {
      expect(
        TakeoffOrchestratorActions.linkLineItemAnnotationFailed({ linkErrorInformation: { errorMessage: 'error' } })
          .type
      ).toBe('[TakeoffOrchestrator] Link LineItem Annotation Failed');
    });

    it('should return linkLineItemAnnotationCompleted action', () => {
      expect(TakeoffOrchestratorActions.linkLineItemAnnotationCompleted().type).toBe(
        '[TakeoffOrchestrator] Link LineItem Annotation Completed'
      );
    });
  });

  it('should return updateScale action', () => {
    expect(TakeoffOrchestratorActions.updateScale({ drawingId: '', scaleMultiplierRatio: 1 }).type).toBe(
      '[TakeoffOrchestrator] Update Estimate Line Items Scale'
    );
  });

  it('should return updateScaleSuccess action', () => {
    expect(TakeoffOrchestratorActions.updateScaleSuccess({ drawingId: '' }).type).toBe(
      '[TakeoffOrchestrator] Update Estimate Line Items Scale Success'
    );
  });

  it('should return updateScaleFailure action', () => {
    expect(TakeoffOrchestratorActions.updateScaleFailure({ message: '' }).type).toBe(
      '[TakeoffOrchestrator] Update Estimate Line Items Scale Failure'
    );
  });

  it('should return updateScaleCompleted action', () => {
    expect(TakeoffOrchestratorActions.updateScaleCompleted().type).toBe('[TakeoffOrchestrator] Update Estimate Line Items Scale Completed');
  });
});
