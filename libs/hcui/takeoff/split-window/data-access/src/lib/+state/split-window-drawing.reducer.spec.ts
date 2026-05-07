import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import * as WindowDrawingBroadcastActions from './split-window-drawing-broadcast.actions';
import * as WindowDrawingActions from './split-window-drawing.actions';
import { initialState, windowDrawingReducer } from './split-window-drawing.reducer';
import { Action } from '@ngrx/store';

describe('WindowDrawingReducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const state = windowDrawingReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  [WindowDrawingActions.splitWindowDrawing, WindowDrawingActions.setIsWindowDrawingDetached].forEach(
    (testAction) => {
      it(`should set isWindowDrawingDetached to true on ${testAction} action`, () => {
        const state = windowDrawingReducer(initialState, testAction);

        expect(state.isWindowDrawingDetached).toBe(true);
      });
    }
  );

  [WindowDrawingActions.combineWindowDrawing, WindowDrawingBroadcastActions.broadcastCombineWindowDrawing].forEach(
    (testAction) => {
      it(`should set isWindowDrawingDetached to false on ${testAction} action`, () => {
        const state = windowDrawingReducer({ ...initialState, isWindowDrawingDetached: true }, testAction);

        expect(state.isWindowDrawingDetached).toBe(false);
      });
    }
  );

  it(`should set activeTakeoff on ${WindowDrawingBroadcastActions.broadcastSetActiveTakeoff} action`, () => {
    const state = windowDrawingReducer(
      {
        ...initialState,
        activeTakeoff: {
          estimateLineItemId: '11',
          measureType: ItemMeasureType.Length,
          itemDescription: 'description1',
          isAssembly: false,
          mode: TakeoffMode.Edit,
        },
      },
      WindowDrawingBroadcastActions.broadcastSetActiveTakeoff({
        estimateLineItemId: '1',
        measureType: ItemMeasureType.Count,
        itemDescription: 'description',
        isAssembly: true,
        mode: TakeoffMode.Add,
        isTwoStageCommit: true,
      })
    );

    expect(state.activeTakeoff).toEqual({
      estimateLineItemId: '1',
      measureType: ItemMeasureType.Count,
      itemDescription: 'description',
      isAssembly: true,
      mode: TakeoffMode.Add,
      isTwoStageCommit: true,
    });
  });

  it(`should set measureType on ${WindowDrawingBroadcastActions.broadcastChangeMeasureType} action`, () => {
    const state = windowDrawingReducer(
      {
        ...initialState,
        activeTakeoff: {
          estimateLineItemId: '11',
          measureType: ItemMeasureType.Length,
          itemDescription: 'description1',
          isAssembly: false,
          mode: TakeoffMode.Edit,
        },
      },
      WindowDrawingBroadcastActions.broadcastChangeMeasureType({
        measureType: ItemMeasureType.Count,
      })
    );

    expect(state.activeTakeoff).toEqual({
      estimateLineItemId: '11',
      measureType: ItemMeasureType.Count,
      itemDescription: 'description1',
      isAssembly: false,
      mode: TakeoffMode.Edit,
    });
  });
});
