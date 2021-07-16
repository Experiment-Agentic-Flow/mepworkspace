import {
  DrawingsLoaded,
  EditDrawingName,
  EditDrawingNameError,
  ConvertDrawing,
  ConvertDrawingSuccess,
  DeleteDrawing,
  LoadDrawings,
  EffectsInit,
  EditDrawingOrder,
  EditDrawingOrderError,
  ConvertDrawingError,
  SelectDrawing,
  ClearSelectedDrawing,
  EditDrawingRotation,
  EditDrawingRotationError,
  EditDrawingScale,
  EditDrawingScaleError,
  DrawingScalesLoaded,
  SelectDrawingScale,
  SetCalibratedDrawingScale,
  CalibratedScaleSaved,
  UnitsOfMeasurementLoaded,
  SelectDrawingIds,
  ClearSelectedDrawingIds,
  DeleteDrawingSuccess
} from './drawings.actions';
import {
  DrawingsState,
  initialState,
  drawingsReducer,
  getFirstDrawingId
} from './drawings.reducer';
import { Drawing } from '../models/drawing-model';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';



describe('Drawings Reducer', () => {
  let createDrawings;

  beforeEach(() => {
    createDrawings = (id: string, name = ''): Drawing => (<any>{
      id: id,
      name: name
    });

    const mockStateService: StateService = {
      selectedEstimateId$: of('estimate-id-1'),
      isometricScale$: of(false)
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useFactory: () => mockStateService }
      ]
    });
  });

  describe('valid Drawings actions ', () => {
    it('EffectsInit - should remove the drawing conversion list', ()=> {
      const state = { convertingList: [{}] }
      const result = drawingsReducer(<any>state, new EffectsInit());
      
      expect(result.convertingList).toEqual([]);
    });

    it('ConvertDrawing - should add a drawing flagged as converting to the drawing conversion list', ()=> {
      const state = { convertingList: [] }
      const result = drawingsReducer(<any>state, new ConvertDrawing('drawing-id', 'drawing-name', 'estimate-id', 'user-id'));
      
      expect(result.convertingList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: true }
      ]));
    });

    it('DrawingConvertSuccess - should remove the drawing from the conversion list', ()=> {
      const state = { convertingList: [
        <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false }
      ]};
      
      const result = drawingsReducer(<any>state, new ConvertDrawingSuccess('drawing-id'));
      expect(result.convertingList).toEqual([]);
    });
    
    it('DrawingsLoaded - should replace the list of known drawings and update loaded', () => {
      const drawings = [
        createDrawings('drawing-1'),
        createDrawings('drawing-2')
      ];
      const action = new DrawingsLoaded(drawings);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.drawingsList.length).toBe(2);
      expect(result.loaded).toBe(true);
    });

    it('DeleteDrawingSuccess - should delete the drawing from state', () => {

      const drawings = [
        createDrawings('drawing-1'),
        createDrawings('drawing-2'),
        createDrawings('drawing-3')
      ];

      const state: DrawingsState = <DrawingsState>{ drawingsList: drawings };
      const action = new DeleteDrawingSuccess('drawing-2');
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

    it('EditDrawingOrder - should set drawing order to the specified new order, for the correct drawing', () => {
      const drawings = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 }
      ];

      const result = drawingsReducer(<DrawingsState>{ drawingsList: drawings }, new EditDrawingOrder('drawing-2', 0.5, 2));

      expect(result.drawingsList.length).toBe(3);
      expect(result.drawingsList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 0.5 },
        { id: 'drawing-3', order: 3 }
      ]));
    });

    it('ConvertDrawingError - should remove the drawing from the conversion list', () => {
      const state = { convertingList: [
        <Drawing>{ id: 'drawing-id', name: 'drawing-name', estimateId: 'estimate-id', isConverting: false }
      ]};
      
      const result = drawingsReducer(<any>state, new ConvertDrawingError('error','drawing-id'));
      expect(result.convertingList).toEqual([]);
    });

    it('LoadDrawings - should clear the selected scale id ', () =>  {
      const state = { selectedDrawingScaleId: 'abc' };
      const result = drawingsReducer(<any>state, new LoadDrawings('estimate-id'));
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedDrawingIds).toEqual([]);
    });

    it('SelectDrawing - should set the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: null, selectedDrawingScaleId: 'abc'};
      const result = drawingsReducer(<any>state, new SelectDrawing('drawing-id'));
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedId).toBeTruthy();
    });

    it('ClearSelectedDrawing - should clear the selectedId and clear selectedDrawingScaleId', () => {
      const state = { selectedId: 'abc', selectedDrawingScaleId: 'abc'};
      const result = drawingsReducer(<any>state, new ClearSelectedDrawing());
      expect(result.selectedDrawingScaleId).toBeFalsy();
      expect(result.selectedId).toBeFalsy();
    });

    it('EditDrawingRotation - should set rotation to new rotation', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 }
      ];

      const state = { drawingsList: drawings};
      const result = drawingsReducer(<any>state, new EditDrawingRotation('drawing-1', 180, 0));
      expect(result.drawingsList[0].rotation ).toBe(180);
    });

    it('EditDrawingRotationError - should set rotation to old rotation', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 180 },
        { id: 'drawing-2', order: 2, rotation: 0 },
        { id: 'drawing-3', order: 3, rotation: 0 }
      ];

      const state = { drawingsList: drawings};
      const result = drawingsReducer(<any>state, new EditDrawingRotationError('drawing-1', 0));
      expect(result.drawingsList[0].rotation ).toBe(0);
    });

    it('EditDrawingScale - should set scale to new scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'a' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' }
      ];

      const state = { drawingsList: drawings};
      const result = drawingsReducer(<any>state, new EditDrawingScale('drawing-1', {id: 'b'}, 'a'));
      expect(result.drawingsList[0].scaleId ).toBe('b');
    });

    it('EditDrawingScaleError - should set scale to old scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, rotation: 0, scaleId: 'b' },
        { id: 'drawing-2', order: 2, rotation: 0, scaleId: 'a' },
        { id: 'drawing-3', order: 3, rotation: 0, scaleId: 'a' }
      ];

      const state = { drawingsList: drawings};
      const result = drawingsReducer(<any>state, new EditDrawingScaleError('drawing-1', 'a'));
      expect(result.drawingsList[0].scaleId ).toBe('a');
    });

    it('RevertDrawingOrder - should set the drawing order to the specified previous value, for the correct drawing', () => {
      const drawings = [
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 0.5 },
        { id: 'drawing-3', order: 3 }
      ];

      const result = drawingsReducer(<DrawingsState>{ drawingsList: drawings }, new EditDrawingOrderError('drawing-2', 2));

      expect(result.drawingsList).toEqual(jasmine.arrayContaining(<Drawing[]>[
        { id: 'drawing-1', order: 1 },
        { id: 'drawing-2', order: 2 },
        { id: 'drawing-3', order: 3 }
      ]));
    });

    it('DrawingScalesLoaded - should replace the scales and update scales loaded', () => {
      const scales = [ { id: 'abc' }, { id: 'def' } ];
      const action = new DrawingScalesLoaded(scales);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.scales.length).toBe(2);
      expect(result.scalesLoaded).toBe(true);
    });

    it('SelectDrawingScale - should set the selected drawing scale ID', () => {
      const expected = 'def';
      const state = { selectedDrawingScaleId: 'abc' };
      const action = new SelectDrawingScale(expected);
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.selectedDrawingScaleId).toEqual(expected);
    });

    it('SetCalibratedDrawingScale - should set the calibrated scale', () => {
      const expected = 'def';
      const state = { calibratedDrawingScale: { id: 'abc' } };
      const action = new SetCalibratedDrawingScale( { id: expected } );
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.calibratedDrawingScale.id).toEqual(expected);
    });

    it('CalibratedScaleSaved - should add the scale to the list of scales', () => {
      const expected1 = 'ghi';
      const expected2 = 'def';
      const currentScales = [ { drawingId: 'abc' }, { drawingId: expected2 }, { drawingId: 'mno' } ];
      const newScale = <any>{ id: expected1, drawingId: expected1 };
      const state = {
        scales: currentScales,
        selectedId: expected2,
        selectedDrawingScaleId: 'jkl'
      };
      const action = new CalibratedScaleSaved( newScale );
      const result: DrawingsState = drawingsReducer(<any>state, action);

      expect(result.scales.length).toEqual(3);
      expect(result.selectedDrawingScaleId).toEqual(expected1);
      expect(result.scales.some( scale => scale.drawingId === expected2 )).toEqual(false);
    });

    it('UnitsOfMeasurementLoaded - should set the UOMS and update scales loaded', () => {
      const uoms: any = [ { id: 'abc' }, { id: 'abc' } ];
      const action = new UnitsOfMeasurementLoaded(uoms);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.uoms.length).toBe(2);
      expect(result.scalesLoaded).toBe(true);
    });

    it('SelectDrawingIds - should set the selectedDrawingIds', () => {
      const drawingIds: string[] = ['drawing-id-1', 'drawing-id-2'];
      const action = new SelectDrawingIds(drawingIds);
      const result: DrawingsState = drawingsReducer(initialState, action);

      expect(result.selectedDrawingIds.length).toBe(2);      
    });
  });

  it('ClearSelectedDrawingIds - should clear the selected drawing Ids and clear selectedDrawingScaleId', () => {
    const state = { selectedDrawingIds: 'abc', selectedDrawingScaleId: 'abc'};
    const result = drawingsReducer(<any>state, new ClearSelectedDrawingIds());
    expect(result.selectedDrawingScaleId).toBeFalsy();
    expect(result.selectedId).toBeFalsy();
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = drawingsReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('getFirstDrawingId()',() => {
    it('should return the drawing Id of the first digital drawing', () => {
      const mockDrawingList = [
          { id:'No-drawingId', order: 1000000 },
          { id: 'drawing-1', order: 1 },
          { id: 'drawing-2', order: 2 },
        ];
      const result = getFirstDrawingId(mockDrawingList);
      expect(result).toEqual('drawing-1');
    });

    it('should return the drawing Id of \'No Drawing\' if no digital drawing is present', () => {
      const mockDrawingList = [
        { id:'No-drawingId', order: 1000000 }
      ];
      const result = getFirstDrawingId(mockDrawingList);
      expect(result).toEqual('No-drawingId');
    });
  });
});
