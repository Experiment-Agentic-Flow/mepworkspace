import { DrawingsLoaded, EditDrawingName, EditDrawingNameError } from './drawings.actions';
import {
  DrawingsState,
  initialState,
  drawingsReducer,
} from './drawings.reducer';
import { Drawing } from '../models/drawing-model';

describe('Drawings Reducer', () => {
  let createDrawings;

  beforeEach(() => {
    createDrawings = (id: string, name = ''): Drawing => (<any>{
      id: id,
      name: name
    });
  });

  describe('valid Drawings actions ', () => {
    it('should return set the list of known Drawings', () => {
      const drawings = [
        createDrawings('DRAWING-AAA'),
        createDrawings('DRAWING-zzz')
      ];
      const action = new DrawingsLoaded(drawings);
      const result: DrawingsState = drawingsReducer(initialState, action);
      const selId: string = result.list[1].id;

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('DRAWING-zzz');
    });

    it('EditDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'drawing two' },
        { id: 'drawing-3', name: 'drawing three' }
      ];

      const result = drawingsReducer(<DrawingsState>{ list: drawings }, new EditDrawingName('drawing-2', 'new name', 'drawing two'));

      expect(result.list.length).toBe(3);
      expect(result.list).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'new name' },
        { id: 'drawing-3', name: 'drawing three' }
      ]));
    });

    it('RevertDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'new name' },
        { id: 'drawing-3', name: 'drawing three' }
      ];

      const result = drawingsReducer(<DrawingsState>{ list: drawings }, new EditDrawingNameError('drawing-2', 'drawing two'));

      expect(result.list).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'drawing two' },
        { id: 'drawing-3', name: 'drawing three' }
      ]));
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
