import * as PrimaryDrawingBroadcastActions from './split-primary-drawing-broadcast.actions';
import * as PrimaryDrawingActions from './split-primary-drawing.actions';
import { initialState, primaryDrawingReducer } from './split-primary-drawing.reducer';

describe('PrimaryDrawingReducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;
    const state = primaryDrawingReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  [PrimaryDrawingActions.splitPrimaryDrawing, PrimaryDrawingActions.setIsPrimaryDrawingDetached].forEach(
    (testAction) => {
      it(`should set isPrimaryDrawingDetached to true on ${testAction} action`, () => {
        const state = primaryDrawingReducer(initialState, testAction);

        expect(state.isPrimaryDrawingDetached).toBe(true);
      });
    }
  );

  [PrimaryDrawingActions.combinePrimaryDrawing, PrimaryDrawingBroadcastActions.broadcastCombinePrimaryDrawing].forEach(
    (testAction) => {
      it(`should set isPrimaryDrawingDetached to false on ${testAction} action`, () => {
        const state = primaryDrawingReducer({ ...initialState, isPrimaryDrawingDetached: true }, testAction);

        expect(state.isPrimaryDrawingDetached).toBe(false);
      });
    }
  );
});
