import { ActionType } from '@hcworkspace/shared/estimating/annotations/model';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';

describe('TakeoffOrchestrator Actions', () => {
  it('should return takeoffOrchestratorDisconnected action', () => {
    expect(TakeoffOrchestratorActions.takeoffOrchestratorDisconnected().type).toBe(
      '[TakeoffOrchestrator] Takeoff Orchestrator Disconnected'
    );
  });

  it('should return takeoffCreated action', () => {
    expect(
      TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation: { estimateLineItems: [], annotationGroups: [] } })
        .type
    ).toBe('[TakeoffOrchestrator] Takeoff Created');
  });

  it('should return takeoffError action', () => {
    expect(TakeoffOrchestratorActions.takeoffError({ takeoffErrorInformation: undefined }).type).toBe(
      '[TakeoffOrchestrator] Takeoff Error'
    );
  });

  it('should return createComponentLineItemsAnnotations action', () => {
    expect(
      TakeoffOrchestratorActions.createComponentLineItemsAnnotations({
        annotationGroups: [{} as any],
        lineItems: [{} as any],
      }).type
    ).toBe('[TakeoffOrchestrator] Create Component Line Items Annotations');
  });

  it('should return createAssemblyLineItemAnnotations action', () => {
    expect(
      TakeoffOrchestratorActions.createAssemblyLineItemAnnotations({
        annotationGroups: [{} as any],
        lineItem: {} as any,
      }).type
    ).toBe('[TakeoffOrchestrator] Create Assembly Line Item Annotations');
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
        deleteItems: {
          estimateLineItemIdList: ['estimateLineItemId'],
          annotationGroupIdList: ['annotationGroupId'],
          estimateId: 'estimateId',
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Start Delete Takeoff');
  });

  it('should return deleteTakeoff action', () => {
    expect(
      TakeoffOrchestratorActions.deleteTakeoff({
        deleteItems: {
          estimateLineItemIdList: ['estimateLineItemId'],
          annotationGroupIdList: ['annoationGroupId'],
          estimateId: 'estimateId',
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Delete Takeoff');
  });

  it('should return deleteTakeoffSuccess action', () => {
    expect(
      TakeoffOrchestratorActions.deleteTakeoffSuccess({
        deleteInformation: { success: true, annotationGroupIdList: ['test_id1'] },
      }).type
    ).toBe('[TakeoffOrchestrator] Delete Takeoff Success');
  });

  it('should return deleteTakeoffFailed action', () => {
    expect(
      TakeoffOrchestratorActions.deleteTakeoffFailed({
        deleteErrorInformation: { errorMessage: 'error', annotationGroupIdList: ['groupId'] },
      }).type
    ).toBe('[TakeoffOrchestrator] Delete Takeoff Failed');
  });

  it('should return deleteTakeoffCompleted action', () => {
    expect(TakeoffOrchestratorActions.deleteTakeoffCompleted().type).toBe(
      '[TakeoffOrchestrator] Delete Takeoff Completed'
    );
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
            drawingId: 'drawingId',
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

  it('should return updateTakeoff action', () => {
    expect(
      TakeoffOrchestratorActions.updateTakeoff({
        updateTakeoffInformation: {
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'lineItemId',
              length: 10,
              count: 2,
            },
          ],
          annotationGroups: [],
        },
        actionType: ActionType.addPoint,
      }).type
    ).toBe('[TakeoffOrchestrator] Update Takeoff');
  });

  it('should return updateTakeoffByScaleChange action', () => {
    expect(
      TakeoffOrchestratorActions.updateTakeoffByScaleChange({
        updateByScaleChange: {
          estimateId: 'estiamteId',
          newScale: <any>{ id: 'scaleId' },
          drawingId: '1234',
          scaleMultiplierRatio: 1,
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Update Takeoff By Scale Change');
  });

  it('should return addToRun action', () => {
    expect(
      TakeoffOrchestratorActions.addToRun({
        updateTakeoffInformation: {
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'lineItemId',
              length: 10,
              count: 2,
            },
          ],
          annotationGroups: [],
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Add To Run');
  });

  it('should return addToRunFailed action', () => {
    expect(TakeoffOrchestratorActions.addToRunFailed({ errorMessage: 'error' }).type).toBe(
      '[TakeoffOrchestrator] Add To Run Failed'
    );
  });

  it('should return addPoint action', () => {
    expect(
      TakeoffOrchestratorActions.addPoint({
        updateTakeoffInformation: {
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'lineItemId',
              length: 10,
              count: 2,
            },
          ],
          annotationGroups: [],
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Add Point');
  });

  it('should return addPointFailed action', () => {
    expect(TakeoffOrchestratorActions.addPointFailed({ errorMessage: 'error' }).type).toBe(
      '[TakeoffOrchestrator] Add Point Failed'
    );
  });

  it('should return deleteAnnotations action', () => {
    expect(
      TakeoffOrchestratorActions.deleteAnnotations({
        updateTakeoffInformation: {
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'lineItemId',
              length: 10,
              count: 2,
            },
          ],
          annotationGroups: [],
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Delete Annotations');
  });

  it('should return deleteAnnotationsFailed action', () => {
    expect(TakeoffOrchestratorActions.deleteAnnotationsFailed({ errorMessage: 'error' }).type).toBe(
      '[TakeoffOrchestrator] Delete Annotations Failed'
    );
  });

  it('should return excludeAnnotation action', () => {
    expect(
      TakeoffOrchestratorActions.excludeAnnotation({
        updateTakeoffInformation: {
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'lineItemId',
              length: 10,
              count: 2,
            },
          ],
          annotationGroups: [],
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Exclude Annotation');
  });

  it('should return excludeAnnotationFailed action', () => {
    expect(TakeoffOrchestratorActions.excludeAnnotationFailed({ errorMessage: 'error' }).type).toBe(
      '[TakeoffOrchestrator] Exclude Annotation Failed'
    );
  });

  it('should return includeAnnotation action', () => {
    expect(
      TakeoffOrchestratorActions.includeAnnotation({
        updateTakeoffInformation: {
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'lineItemId',
              length: 10,
              count: 2,
            },
          ],
          annotationGroups: [],
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Include Annotation');
  });

  it('should return includeAnnotationFailed action', () => {
    expect(TakeoffOrchestratorActions.includeAnnotationFailed({ errorMessage: 'error' }).type).toBe(
      '[TakeoffOrchestrator] Include Annotation Failed'
    );
  });

  it('should return updateWorkspaceScale action', () => {
    expect(
      TakeoffOrchestratorActions.updateWorkspaceScale({
        updateTakeoffInformation: {
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'lineItemId',
              length: 10,
              count: 2,
            },
          ],
          annotationGroups: [],
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Update Workspace Scale');
  });

  it('should return updateWorkspaceScaleFailed action', () => {
    expect(TakeoffOrchestratorActions.updateWorkspaceScaleFailed({ errorMessage: 'error' }).type).toBe(
      '[TakeoffOrchestrator] Update Workspace Scale Failed'
    );
  });

  it('should return updateTakeoffByScaleChangeSuccess action', () => {
    expect(
      TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
        updateInformation: { drawingId: '1234', newScale: <any>{ id: 'scaleId' } },
      }).type
    ).toBe('[TakeoffOrchestrator] Update Takeoff By Scale Change Success');
  });

  it('should return updateTakeoffByScaleChangeFailed action', () => {
    const errorMessage = 'scale change failed error';
    const drawingId = 'drawing-123';
    const action = TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
      errorMessage: errorMessage,
      drawingId: drawingId,
    });

    expect(action.type).toBe('[TakeoffOrchestrator] Update Takeoff By Scale Change Failed');
    expect(action.errorMessage).toBe(errorMessage);
    expect(action.drawingId).toBe(drawingId);
  });

  describe('Edit Typical actions', () => {
    it('should create editTypical action with correct payload and type', () => {
      const payload = {
        editTypicalRequest: {
          estimateId: 'estimateId',
          editTypicalData: {
            typicalHeaderId: 'typicalHeaderId',
            typicalHeaderName: 'Test Typical',
            categoryId: 'categoryId',
            categoryName: 'categoryName',
            items: [],
            tags: [],
          },
          annotationGroupIdsToDelete: ['annotation1', 'annotation2'],
        },
      };
      const action = TakeoffOrchestratorActions.editTypical(payload);
      expect(action.type).toBe('[TakeoffOrchestrator] Edit Typical');
      expect(action.editTypicalRequest).toEqual(payload.editTypicalRequest);
    });

    it('should create editTypicalSuccess action with all properties', () => {
      const payload = {
        success: true,
        typicalHeaderId: 'typicalHeaderId',
        deletedAnnotationGroupIds: ['a1', 'a2'],
      };
      const action = TakeoffOrchestratorActions.editTypicalSuccess(payload);
      expect(action.type).toBe('[TakeoffOrchestrator] Edit Typical Success');
      expect(action.success).toBe(true);
      expect(action.typicalHeaderId).toBe('typicalHeaderId');
      expect(action.deletedAnnotationGroupIds).toEqual(['a1', 'a2']);
    });

    it('should return editTypicalFailed action', () => {
      expect(
        TakeoffOrchestratorActions.editTypicalFailed({
          errorMessage: 'Failed to edit typical',
        }).type
      ).toBe('[TakeoffOrchestrator] Edit Typical Failed');
    });
  });

  it('should return modifyAnnotations action', () => {
    expect(
      TakeoffOrchestratorActions.modifyAnnotations({
        updateTakeoffInformation: {
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'lineItemId',
              length: 10,
              count: 2,
            },
          ],
          annotationGroups: [],
        },
      }).type
    ).toBe('[TakeoffOrchestrator] Modify Annotations');
  });

  it('should return modifyAnnotationsFailed action', () => {
    expect(TakeoffOrchestratorActions.modifyAnnotationsFailed({ errorMessage: 'error' }).type).toBe(
      '[TakeoffOrchestrator] Modify Annotations Failed'
    );
  });
});
