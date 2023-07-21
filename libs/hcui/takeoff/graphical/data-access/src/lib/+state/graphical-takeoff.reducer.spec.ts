import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { initialState, reducer } from './graphical-takeoff.reducer';

describe('GraphicalTakeoff Reducer', () => {
  beforeEach(() => {});

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  it('should set both saveAnnotationsSuccess and saveAnnotationsFailure to false on saveAnnotations', () => {
    const truthyState = {
      ...initialState,
      saveAnnotationsSuccess: true,
      saveAnnotationsFailure: true,
    };

    const action = GraphicalTakeoffActions.saveAnnotations;

    const newState = reducer(truthyState, action);

    expect(newState.saveAnnotationsSuccess).toEqual(false);
    expect(newState.saveAnnotationsFailure).toEqual(false);
  });

  it('should set saveAnnotationsSuccess to true on saveAnnotationsSuccess', () => {
    const action = GraphicalTakeoffActions.saveAnnotationsSuccess;

    const newState = reducer(initialState, action);

    expect(newState.saveAnnotationsSuccess).toEqual(true);
    expect(newState.saveAnnotationsFailure).toEqual(false);
  });

  it('should set saveAnnotationsFailure to true on saveAnnotationsFailure', () => {
    const action = GraphicalTakeoffActions.saveAnnotationsFailure;

    const newState = reducer(initialState, action);

    expect(newState.saveAnnotationsFailure).toEqual(true);
    expect(newState.saveAnnotationsSuccess).toEqual(false);
  });

  it('should set updateScaleSuccess to true on updateScaleSuccess', () => {
    const action = GraphicalTakeoffActions.updateScaleSuccess;

    const newState = reducer(initialState, action);

    expect(newState.updateScaleSuccess).toEqual(true);
  });

  it('should set updateScaleSuccess to false on auditTrailRefreshed', () => {
    const action = GraphicalTakeoffActions.auditTrailRefreshed;

    const newState = reducer(initialState, action);

    expect(newState.updateScaleSuccess).toEqual(false);
  });

  it('should set saveAnnotationsSuccess and saveAnnotationsFailure to false on initializeStateForCreateLineItemsAnnotation', () => {
    const truthyState = {
      ...initialState,
      saveAnnotationsSuccess: true,
      saveAnnotationsFailure: true,
    };

    const action = GraphicalTakeoffActions.initializeStateForCreateLineItemsAnnotation;

    const newState = reducer(truthyState, action);

    expect(newState.saveAnnotationsSuccess).toEqual(false);
    expect(newState.saveAnnotationsFailure).toEqual(false);
  });

  it('should set saveAnnotationsSuccess to true on saveTakeoffBySagaCompleted', () => {
    const action = GraphicalTakeoffActions.saveTakeoffBySagaCompleted;

    const newState = reducer(initialState, action);

    expect(newState.saveAnnotationsSuccess).toEqual(true);
    expect(newState.saveAnnotationsFailure).toEqual(false);
  });
});
