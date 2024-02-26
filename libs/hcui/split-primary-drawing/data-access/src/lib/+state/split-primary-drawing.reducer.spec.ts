import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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

  it(`should set activeTakeoff on ${PrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff} action`, () => {
    const state = primaryDrawingReducer(
      {
        ...initialState,
        activeTakeoff: {
          estimateLineItemId: '11',
          measureType: ItemMeasureType.Length,
          itemDescription: 'description1',
          takeoffIdValue: '22',
          isAssembly: false,
          isInEditMode: false,
        },
      },
      PrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
        estimateLineItemId: '1',
        measureType: ItemMeasureType.Count,
        itemDescription: 'description',
        takeoffIdValue: '2',
        isAssembly: true,
        isInEditMode: true,
      })
    );

    expect(state.activeTakeoff).toEqual({
      estimateLineItemId: '1',
      measureType: ItemMeasureType.Count,
      itemDescription: 'description',
      takeoffIdValue: '2',
      isAssembly: true,
      isInEditMode: true,
    });
  });

  it(`should set measureType on ${PrimaryDrawingBroadcastActions.broadcastChangeMeasureType} action`, () => {
    const state = primaryDrawingReducer(
      {
        ...initialState,
        activeTakeoff: {
          estimateLineItemId: '11',
          measureType: ItemMeasureType.Length,
          itemDescription: 'description1',
          takeoffIdValue: '22',
          isAssembly: false,
          isInEditMode: false,
        },
      },
      PrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
        measureType: ItemMeasureType.Count,
      })
    );

    expect(state.activeTakeoff).toEqual({
      estimateLineItemId: '11',
      measureType: ItemMeasureType.Count,
      itemDescription: 'description1',
      takeoffIdValue: '22',
      isAssembly: false,
      isInEditMode: false,
    });
  });
});
