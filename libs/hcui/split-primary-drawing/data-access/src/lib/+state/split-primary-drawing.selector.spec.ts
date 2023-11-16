import { PrimaryDrawingState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';

describe('PrimaryDrawing Selectors', () => {
  const initialState: PrimaryDrawingState = {
    isDetached: false,
  };

  it('getIsPrimaryDrawingDetached should return the isDetached property', () => {
    const result = primaryDrawingQuery.getIsPrimaryDrawingDetached.projector(initialState);
    expect(result).toBe(false);
  });
});
