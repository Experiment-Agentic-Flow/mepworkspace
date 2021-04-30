import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { initialState, reducer } from './graphical-takeoff.reducer';

describe('GraphicalTakeoff Reducer', () => {

  beforeEach(() => {});

  //describe('valid GraphicalTakeoff actions', () => {
  //   it('loadGraphicalTakeoffSuccess should return set the list of known GraphicalTakeoff', () => {
  //     const graphicalTakeoff = [
  //       createGraphicalTakeoffEntity('PRODUCT-AAA'),
  //       createGraphicalTakeoffEntity('PRODUCT-zzz'),
  //     ];
  //     const action = GraphicalTakeoffActions.loadGraphicalTakeoffSuccess({ graphicalTakeoff });

  //     const result: State = reducer(initialState, action);

  //     expect(result.loaded).toBe(true);
  //     expect(result.ids.length).toBe(2);
  //   });
  // });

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
      saveAnnotationsFailure: true
    }

    const action = GraphicalTakeoffActions.saveAnnotations;

    const newState = reducer(truthyState, action);

    expect(newState.saveAnnotationsSuccess).toEqual(false);
    expect(newState.saveAnnotationsFailure).toEqual(false);
  });

  it('should set both saveAnnotationsSuccess and saveAnnotationsFailure to false on saveAnnotations', () => {
    const truthyState = {
      ...initialState,
      saveAnnotationsSuccess: true,
      saveAnnotationsFailure: true
    }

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
});
