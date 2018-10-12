import { DrawingsLoaded } from './drawings.actions';
import {
  DrawingsState,
  initialState,
  drawingsReducer,
  Drawing
} from './drawings.reducer';

describe('Drawings Reducer', () => {
  const getDrawingsId = it => it['id'];
  let createDrawings;

  beforeEach(() => {
    createDrawings = (id: string, name = ''): Drawing => (<any>{
      name: name
    });
  });

  describe('valid Drawings actions ', () => {
    it('should return set the list of known Drawings', () => {
      const drawingss = [
        createDrawings('PRODUCT-AAA'),
        createDrawings('PRODUCT-zzz')
      ];
      const action = new DrawingsLoaded(drawingss);
      const result: DrawingsState = drawingsReducer(initialState, action);
      const selId: string = getDrawingsId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = drawingsReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
