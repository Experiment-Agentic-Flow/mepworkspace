import { PrimaryDrawingState } from './primary-drawing.reducer';
import { primaryDrawingQuery } from './primary-drawing.selector';

describe('PrimaryDrawing Selectors', () => {
  const initialState: PrimaryDrawingState = {
    isDetached: false,
  };

  it('getIsPrimaryDrawingDetached should return the isDetached property', () => {
    const result = primaryDrawingQuery.getIsPrimaryDrawingDetached.projector(initialState);
    expect(result).toBe(false);
  });
});
