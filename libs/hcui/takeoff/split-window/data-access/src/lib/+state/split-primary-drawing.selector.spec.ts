import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { PrimaryDrawingState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';

describe('PrimaryDrawing Selectors', () => {
  const initialState: PrimaryDrawingState = {
    isPrimaryDrawingDetached: false,
    activeTakeoff: null,
  };

  it('getIsPrimaryDrawingDetached should return the isDetached property', () => {
    const result = primaryDrawingQuery.getIsPrimaryDrawingDetached.projector(initialState);
    expect(result).toBe(false);
  });

  it('getActiveTakeoff should return the activeTakeoff property', () => {
    const result = primaryDrawingQuery.getActiveTakeoff.projector({
      ...initialState,
      activeTakeoff: {
        estimateLineItemId: '1',
        measureType: ItemMeasureType.Count,
        itemDescription: 'description',
        isAssembly: false,
        mode: TakeoffMode.Add,
      },
    });
    expect(result).toEqual({
      estimateLineItemId: '1',
      measureType: ItemMeasureType.Count,
      itemDescription: 'description',
      isAssembly: false,
      mode: TakeoffMode.Add,
    });
  });
});
