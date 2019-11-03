import { CanvasLoaded } from './canvas.actions';
import { CanvasState, Entity, initialState, reducer } from './canvas.reducer';

describe('Canvas Reducer', () => {
  const getCanvasId = it => it['id'];
  let createCanvas;

  beforeEach(() => {
    createCanvas = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Canvas actions ', () => {
    it('should return set the list of known Canvas', () => {
      const canvass = [createCanvas('PRODUCT-AAA'), createCanvas('PRODUCT-zzz')];
      const action = new CanvasLoaded(canvass);
      const result: CanvasState = reducer(initialState, action);
      const selId: string = getCanvasId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
