import { Entity, CanvasState } from './canvas.reducer';
import { canvasQuery } from './canvas.selectors';

describe('Canvas Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCanvasId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createCanvas = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      canvas: {
        list: [createCanvas('PRODUCT-AAA'), createCanvas('PRODUCT-BBB'), createCanvas('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Canvas Selectors', () => {

    describe("getAllCanvas()", () => {
      it('should return the list of Canvas', () => {
        const results = canvasQuery.getAllCanvas(storeState);
        const selId = getCanvasId(results[1]);

        expect(results.length).toBe(3);
        expect(selId).toBe('PRODUCT-BBB');
      });

      it('should return empty list if canvas not loaded', () => {
        storeState.canvas.loaded = false;
        const results = canvasQuery.getAllCanvas(storeState);
        expect(results.length).toBe(0);
      });
    });

    describe("getSelectedCanvas()", () => {
      it('should return the selected Entity', () => {
        const result = canvasQuery.getSelectedCanvas(storeState);
        const selId = getCanvasId(result);
        expect(selId).toBe('PRODUCT-BBB');
      });

      it('should return undefined if selected canvas doesnt exist in state', () => {
        storeState.canvas.selectedId = "foobar";
        const result = canvasQuery.getSelectedCanvas(storeState);
        expect(result).toBe(undefined);
      });
    });


    it("getLoaded() should return the current 'loaded' status", () => {
      const result = canvasQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = canvasQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
