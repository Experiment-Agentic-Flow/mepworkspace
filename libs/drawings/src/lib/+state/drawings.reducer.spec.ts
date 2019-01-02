import { DrawingsLoaded, EditDrawingName, EditDrawingNameError, ConvertDrawing, ConvertDrawingSuccess, DeleteDrawing } from './drawings.actions';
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
    it('ConvertDrawing - should add a drawing flagged as converting to the drawing conversion list', ()=> {
      const state = { convertingList: [] }
      const result = drawingsReducer(<any>state, new ConvertDrawing('drawing-id', 'drawing-name', 'estimate-id'));
      
      expect(result.convertingList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-id', name: 'drawing-name', jobId: 'estimate-id', isConverting: true }
      ]));
    });

    it('DrawingConvertSuccess - should remove the drawing from the conversion list', ()=> {
      const state = { convertingList: [
        <Drawing>{ id: 'drawing-id', name: 'drawing-name', jobId: 'estimate-id', isConverting: false }
      ]};
      
      const result = drawingsReducer(<any>state, new ConvertDrawingSuccess('drawing-id'));
      expect(result.convertingList).toEqual([]);
    });

    it('LoadDrawings - should replace the list of known drawings for the given id', () => {
      const drawings = <Drawing[]>[
        { id: '1', jobId: 'estimateId' },
        { id: '2', jobId: 'estimateId' },
        { id: '3', jobId: 'estimateId' }
      ];

      const initialState = <DrawingsState>{
        drawingsList: [
          { id: '1', jobId: 'estimateId' },
          { id: '2', jobId: 'estimateId' },
          { id: '1', jobId: 'anotherEstimateId' },
          { id: '2', jobId: 'anotherEstimateId' },
          { id: '3', jobId: 'anotherEstimateId' }
        ]
      };

      const action = new DrawingsLoaded(drawings, 'estimateId', new Date());
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.drawingsList).toEqual(jasmine.arrayWithExactContents(<Drawing[]>[
        { id: '1', jobId: 'estimateId' },
        { id: '2', jobId: 'estimateId' },
        { id: '3', jobId: 'estimateId' },
        { id: '1', jobId: 'anotherEstimateId' },
        { id: '2', jobId: 'anotherEstimateId' },
        { id: '3', jobId: 'anotherEstimateId' }        
      ]));
    });

    it('LoadDrawings - should store response time', () => {
      const drawings = <Drawing[]>[];

      const initialState = <Pick<DrawingsState, 'drawingsList' | 'drawingLoadTimes'>>{
        drawingsList: [],
        drawingLoadTimes: { estimateOneId: new Date(1999, 1, 1, 1, 1, 1), estimateTwoId: new Date(1999, 1, 1, 1, 1, 2) }
      };

      const action = new DrawingsLoaded(drawings, 'newEstimateId', new Date(1999, 1, 1, 1, 1, 3));
      const result: DrawingsState = drawingsReducer(<any>initialState, action);

      expect(result.drawingLoadTimes).toEqual({
        estimateOneId: new Date(1999, 1, 1, 1, 1, 1),
        estimateTwoId: new Date(1999, 1, 1, 1, 1, 2),
        newEstimateId: new Date(1999, 1, 1, 1, 1, 3)
      });
    });

    it('LoadDrawings - should update response time', () => {
      const drawings = <Drawing[]>[];

      const initialState = <Pick<DrawingsState, 'drawingsList' | 'drawingLoadTimes'>>{
        drawingsList: [],
        drawingLoadTimes: { estimateOneId: new Date(1999, 1, 1, 1, 1, 1), estimateTwoId: new Date(1999, 1, 1, 1, 1, 2) }
      };

      const action = new DrawingsLoaded(drawings, 'estimateOneId', new Date(1999, 1, 1, 1, 1, 3));
      const result: DrawingsState = drawingsReducer(<any>initialState, action);

      expect(result.drawingLoadTimes).toEqual({
        estimateOneId: new Date(1999, 1, 1, 1, 1, 3),
        estimateTwoId: new Date(1999, 1, 1, 1, 1, 2)
      });
    });

    it('DeleteDrawing - should delete the drawing from state', () => {

      const drawings = [
        createDrawings('drawing-1'),
        createDrawings('drawing-2'),
        createDrawings('drawing-3')
      ];

      const state: DrawingsState = <DrawingsState>{ drawingsList: drawings };
      const action = new DeleteDrawing('drawing-2');
      const result: DrawingsState = drawingsReducer(state, action);
      expect(result.drawingsList.filter(d => d.id === 'drawing-2')).toEqual([]);
    });

    it('EditDrawingName - should set correct drawing name', () => {
      const drawings = [
        { id: 'drawing-1', name: 'drawing one' },
        { id: 'drawing-2', name: 'drawing two' },
        { id: 'drawing-3', name: 'drawing three' }
      ];

      const result = drawingsReducer(<DrawingsState>{ drawingsList: drawings }, new EditDrawingName('drawing-2', 'new name', 'drawing two'));

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(jasmine.arrayContaining(<Drawing[]>[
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

      const result = drawingsReducer(<DrawingsState>{ drawingsList: drawings }, new EditDrawingNameError('drawing-2', 'drawing two'));

      expect(result.drawingsList).toEqual(jasmine.arrayContaining(<Drawing[]>[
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
