import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorState, initialState, takeoffOrchestratorReducer } from './takeoff-orchestrator.reducer';
import { drawingCreated } from '@hcworkspace/shared/estimating/drawings/data-access';

describe('TakeoffOrchestrator Reducer', () => {
  describe('should set takeoffResultInformation', () => {
    it('should set takeoffResultInformation when takeoffCreated()', () => {
      const takeoffInformation = {
        estimateLineItems: [{ id: '1' } as EstimateLineItem],
        annotationGroups: [{ id: '3' } as AnnotationGroup],
      };
      const action = TakeoffOrchestratorActions.takeoffCreated({ takeoffInformation: takeoffInformation });

      const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

      expect(result).toBeDefined();
      expect(result.takeoffResultInformation).toBe(takeoffInformation);
    });
  });

  it('should set takeoffErrorInformation when takeoffError()', () => {
    const takeoffErrorInformation = {
      descriptionNotUniqueError: false,
    };
    const action = TakeoffOrchestratorActions.takeoffError({ takeoffErrorInformation: takeoffErrorInformation });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.takeoffErrorInformation).toBe(takeoffErrorInformation);
  });

  it('should set unlinkInformation and unlinkErrorInformation when unlinkLineItemAnnotationSuccess()', () => {
    const unlinkInformation = { success: true, estimateLineItemId: 'estimateLineItemId' };
    const action = TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess({
      unlinkInformation: unlinkInformation,
    });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.unlinkInformation).toBe(unlinkInformation);
    expect(result.unlinkErrorInformation).toEqual(undefined);
  });

  it('should set unlinkInformation and unlinkErrorInformation with undefined when unlinkLineItemAnnotationCompleted()', () => {
    const action = TakeoffOrchestratorActions.unlinkLineItemAnnotationCompleted();

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.unlinkInformation).toBe(undefined);
    expect(result.unlinkErrorInformation).toEqual(undefined);
  });

  it('should set unlinkErrorInformation when unlinkAnnotationFailed()', () => {
    const unlinkErrorInformation = { errorMessage: 'My error' };
    const action = TakeoffOrchestratorActions.unlinkAnnotationFailed({
      unlinkErrorInformation: unlinkErrorInformation,
    });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.unlinkErrorInformation).toEqual(unlinkErrorInformation);
  });

  it('should set deleteTakeoffInformation when deleteTakeoffSuccess()', () => {
    const deleteInformation = { success: true, annotationGroupIdList: ['test_id1'] };
    const action = TakeoffOrchestratorActions.deleteTakeoffSuccess({ deleteInformation: deleteInformation });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.deleteTakeoffInformation).toBe(deleteInformation);
  });

  it('should set deleteTakeoffInformation and deleteErrorInformation with undefined when deleteTakeoffCompleted()', () => {
    const action = TakeoffOrchestratorActions.deleteTakeoffCompleted();

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.deleteTakeoffInformation).toBe(undefined);
    expect(result.deleteErrorInformation).toBe(undefined);
  });

  it('should set linkInformation to true and linkErrorInformation to undefined when linkLineItemAnnotationSuccess()', () => {
    const linkInformation = {
      success: true,
      estimateLineItemId: 'lineItem_id1',
      annotationGroupId: 'annotationGroup_id1',
      itemDescription: 'itemDescription',
    };
    const action = TakeoffOrchestratorActions.linkLineItemAnnotationSuccess({ linkInformation: linkInformation });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.linkInformation).toBe(linkInformation);
    expect(result.linkErrorInformation).toBeUndefined();
  });

  it('should set linkInformation and linkErrorInformation with undefined when linkLineItemAnnotationCompleted()', () => {
    const action = TakeoffOrchestratorActions.linkLineItemAnnotationCompleted();

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.linkInformation).toBe(undefined);
    expect(result.linkErrorInformation).toBe(undefined);
  });

  it('should set linkErrorInformation with message error and when linkLineItemAnnotationFailed()', () => {
    const linkErrorInformation = { errorMessage: 'error' };
    const action = TakeoffOrchestratorActions.linkLineItemAnnotationFailed({
      linkErrorInformation: linkErrorInformation,
    });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.linkErrorInformation).toEqual(linkErrorInformation);
  });

  it('should set deleteErrorInformation when deleteTakeoffFailed()', () => {
    const deleteErrorInformation = { errorMessage: 'error on delete' };
    const action = TakeoffOrchestratorActions.deleteTakeoffFailed({
      deleteErrorInformation: deleteErrorInformation,
    });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.deleteErrorInformation).toEqual(deleteErrorInformation);
  });

  it('should set updateScaleInformation true and the drawingId when updateScaleInformation()', () => {
    const action = TakeoffOrchestratorActions.updateScaleSuccess({ drawingId: 'drawingId' });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.updateScaleInformation).toEqual({ success: true, drawingId: 'drawingId' });
  });

  it('should set updateScaleInformation undefined when updateScaleCompleted()', () => {
    const action = TakeoffOrchestratorActions.updateScaleCompleted();

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.updateScaleInformation).toEqual(undefined);
  });

  it('should set updateScaleInformation true and the drawingId when updateTakeoffByScaleChangeSuccess()', () => {
    const action = TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
      updateInformation: { drawingId: 'drawingId', newScale: <any>{} },
    });

    const result: TakeoffOrchestratorState = takeoffOrchestratorReducer(initialState, action);

    expect(result).toBeDefined();
    expect(result.updateScaleInformation).toEqual({ success: true, drawingId: 'drawingId' });
  });
});
