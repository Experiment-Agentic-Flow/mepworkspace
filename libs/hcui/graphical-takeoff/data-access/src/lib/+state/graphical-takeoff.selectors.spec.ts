import { initialState } from './graphical-takeoff.reducer';
import * as GraphicalTakeoffSelectors from './graphical-takeoff.selectors';

describe('GraphicalTakeoff Selectors', () => {
  let state;

  beforeEach(() => {
    state = {
      graphicalTakeoff: {
        ...initialState
      }
    };
  });

  describe('GraphicalTakeoff Selectors', () => {

    it("getGraphicalTakeoffState() should return the full state", () => {
      const result = GraphicalTakeoffSelectors.getGraphicalTakeoffState(state);

      const expected = {
        ...initialState
      }

      expect(result).toEqual(expected);
    });

    it("getSaveAnnotationsSuccess() should return the current 'saveannotationsSuccess' state", () => {
      state.graphicalTakeoff.saveAnnotationsSuccess = false;
      const result1 = GraphicalTakeoffSelectors.getSaveAnnotationsSuccess(state);
      expect(result1).toEqual(false);

      const state2 = {
        graphicalTakeoff: {
          ...initialState,
          saveAnnotationsSuccess: true
        }
      };

      state2.graphicalTakeoff.saveAnnotationsSuccess = true;
      const result2 = GraphicalTakeoffSelectors.getSaveAnnotationsSuccess(state2);
      expect(result2).toEqual(true);
    });

    it("getSaveAnnotationsSuccess() should return the current 'saveannotationsSuccess' state", () => {
      state.graphicalTakeoff.saveAnnotationsFailure = false;
      const result1 = GraphicalTakeoffSelectors.getSaveAnnotationsFailure(state);
      expect(result1).toEqual(false);

      const state2 = {
        graphicalTakeoff: {
          ...initialState,
          saveAnnotationsFailure: true
        }
      };
      
      state2.graphicalTakeoff.saveAnnotationsFailure = true;
      const result2 = GraphicalTakeoffSelectors.getSaveAnnotationsFailure(state2);
      expect(result2).toEqual(true);
    });

    it("getUpdateScaleSuccess() should return the current 'updateScaleSuccess' state", () => {
      const state = { graphicalTakeoff: { updateScaleSuccess: true } };

      const result = GraphicalTakeoffSelectors.getUpdateScaleSuccess(state);
  
      expect(result).toBe(true);
    });
  });
});
