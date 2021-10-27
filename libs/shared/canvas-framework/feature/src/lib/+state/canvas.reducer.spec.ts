import { CanvasActionTypes, CanvasLoaded, CanvasLoadError } from './canvas.actions';
import { CanvasState, Entity, initialCanvasState, canvasReducer } from './canvas.reducer';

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
      const result: CanvasState = canvasReducer(initialCanvasState, action);
      const selId: string = getCanvasId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  it('canvasReducer() should use and return the initial canvas state if necessary', ()=>{
    const wrongAction = {} as any;
    const result = canvasReducer(undefined, wrongAction);
    expect(result).toEqual(initialCanvasState);
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = canvasReducer(initialCanvasState, action);

      expect(result).toBe(initialCanvasState);
    });
  });
});
