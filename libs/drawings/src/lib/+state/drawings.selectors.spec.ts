import { drawingsQuery } from './drawings.selectors';
import { Drawing } from '../models/drawing-model';

describe('Drawings Selectors', () => {
  const ERROR_MSG = 'No Error Available';

  let storeState;

  beforeEach(() => {
    const createDrawings = (id: string, name = ''): Drawing => (<any>{
      id: id,
      name: name
    });
    storeState = {
      drawings: {
        drawingsList: [
          createDrawings('DRAWING-AAA'),
          createDrawings('DRAWING-BBB'),
          createDrawings('DRAWING-CCC')
        ],
        drawingLoadTimes: { 'estimate-id': new Date(2001, 1, 1) },
        selectedId: 'DRAWING-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Drawings Selectors', () => {
    it('getAllDrawings() should return the list of Drawings', () => {
      const results = drawingsQuery.getAllDrawings(storeState);
      const selId = results[1].id;

      expect(results.length).toBe(3);
      expect(selId).toBe('DRAWING-BBB');
    });

    it('getSelectedDrawings() should return the selected Entity', () => {
      const result = drawingsQuery.getSelectedDrawings(storeState);
      const selId = result.id;

      expect(selId).toBe('DRAWING-BBB');
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = drawingsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getDrawingLoadTimes() should return the drawingLoadTimes", () => {
      const result = drawingsQuery.getDrawingLoadTimes(storeState);

      expect(result).toEqual({ 'estimate-id': new Date(2001, 1, 1) });
    });
  });
});
