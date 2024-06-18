import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { WindowDrawingState } from './split-window-drawing.reducer';
import { windowDrawingQuery } from './split-window-drawing.selector';

describe('WindowDrawing Selectors', () => {
  const initialState: WindowDrawingState = {
    isWindowDrawingDetached: false,
    activeTakeoff: null,
  };

  it('getIsWindowDrawingDetached should return the isDetached property', () => {
    const result = windowDrawingQuery.getIsWindowDrawingDetached.projector(initialState);
    expect(result).toBe(false);
  });

  it('getActiveTakeoff should return the activeTakeoff property', () => {
    const result = windowDrawingQuery.getActiveTakeoff.projector({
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
