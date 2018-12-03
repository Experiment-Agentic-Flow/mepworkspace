import { DrawingsLoaded, DeleteDrawing } from './drawings.actions';
import {
  DrawingsState,
  initialState,
  drawingsReducer,
  Drawing
} from './drawings.reducer';

describe('Drawings Reducer', () => {
  let createDrawings;

  beforeEach(() => {
    createDrawings = (id: string, name = ''): Drawing => (<any>{
      id: id,
      name: name
    });
  });

  describe('valid Drawings actions ', () => {
    it('should return set the list of known drawings when handling the LoadDrawings action', () => {
      const drawings = [
        createDrawings('DRAWING-AAA'),
        createDrawings('DRAWING-zzz')
      ];
      const action = new DrawingsLoaded(drawings);
      const result: DrawingsState = drawingsReducer(initialState, action);
      const selId: string = result.drawingsList[1].id;

      expect(result.loaded).toBe(true);
      expect(result.drawingsList.length).toBe(2);
      expect(selId).toBe('DRAWING-zzz');
    });

    it('should delete the drawing from state when handling the DeleteDrawing action', () => {

      const drawings = [
        createDrawings('drawing-1'),
        createDrawings('drawing-2'),
        createDrawings('drawing-3')
      ];
     
      const state: DrawingsState = <DrawingsState>{ drawingsList: drawings };
      const action = new DeleteDrawing('drawing-2');
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.drawingsList.filter(d => d.id === 'drawing-2')).toBe([]);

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
