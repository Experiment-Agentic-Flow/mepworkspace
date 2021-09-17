import { drawingsQuery } from './drawings.selectors';
import { Drawing } from '../models/drawing-model';
import { Scale } from '../models/scale-model';
import { UnitOfMeasure } from '../models/uom-model';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';

describe('Drawings Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const createDrawings = (id: string, name = '', scaleId = ''): Drawing => (<any>{
    id: id,
    name: name,
    scaleId: scaleId
  });

  const createScales = (id: string, length: number = 0): Scale => (<any>{
    id: id,
    drawingLength: length,
    drawingUoM: { isMetric: true }
  });

  const createUoMs = (id: string): UnitOfMeasure => (<any>{
    id: id,
    name: 'name',
    abbreviation: 'abbr',
    isMetric: true
  })

  let storeState;

  beforeEach(() => {
    const mockStateService: StateService = {
      selectedEstimateId$: of('estimate-id-1'),
      isometricScale$: of(false),
      enableNewScales$: of(false)
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: StateService, useFactory: () => mockStateService }
      ]
    });

    storeState = {
      drawings: {
        drawingsList: [
          createDrawings('DRAWING-AAA'),
          createDrawings('DRAWING-BBB'),
          createDrawings('DRAWING-CCC')
        ],
        drawingsWithAnnotations: [],
        selectedId: 'DRAWING-BBB',
        error: ERROR_MSG,
        loaded: true,
        uomsLoaded: true,
        isDigitalDrawing: true,
        scalesLoaded: true,
        convertingList: [
          createDrawings('DRAWING-DDD'),
          createDrawings('DRAWING-EEE')
        ],
        selectedDrawingScaleId: 'vidi',
        calibratedDrawingScale: createScales('vici'),
        scales: [
          createScales('veni', 5),
          createScales('vidi', 50),
          createScales('vici', 500)
        ],
        selectedUoMId: 'r2d2',
        uoms: [
          createUoMs('r2d2'),
          createUoMs('c3p0'),
        ],
        selectedDrawingIds: [],
        pendingConversions: [],
        conversionResults: []
      }
    };
  });

  describe('Drawings Selectors', () => {

    describe('getAllDrawings()', () => {
      it('should return the list of drawings', () => {
        const results = drawingsQuery.getAllDrawings(storeState);
        const selId = results[1].id;

        expect(results.length).toBe(3);
        expect(selId).toBe('DRAWING-BBB');
      });
    });

    it('getDrawingsWithAnnotations() should return drawingIds list which has annotations', () => {
      const mockmockdrawingsWithAnnotations: string[] = ['1', '2'];
  
      storeState = {
        drawings: {
          ...storeState.annotations,
          drawingsWithAnnotations: mockmockdrawingsWithAnnotations
        }
      };
  
      const result = drawingsQuery.getDrawingsWithAnnotations(storeState);
      expect(result).toEqual(mockmockdrawingsWithAnnotations)
    });

    it('getSelectedDrawings() should return the selected Entity', () => {
      const result = drawingsQuery.getSelectedDrawings(storeState);
      const selId = result.id;

      expect(selId).toBe('DRAWING-BBB');
    });

    it("getDrawingsLoaded() should return the current 'loaded' status", () => {
      const result = drawingsQuery.getDrawingsLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = drawingsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it("getLoadedUoMs() should return the current 'uomsLoaded' status", () => {
      const result = drawingsQuery.getLoadedUoMs(storeState);

      expect(result).toBe(true);
    });

    describe('selectedDrawingIds Selectors', () => {
      it("getSelectedDrawingIds() should return the current 'selectedDrawingIds' values", () => {
        const result = drawingsQuery.getSelectedDrawingIds(storeState);

        expect(result).toEqual([]);
      });

      it("getSelectedDrawingIds() should return the updated 'selectedDrawingIds' values", () => {
        storeState.drawings.selectedDrawingIds = ['drawing-1', 'drawing2'];
        const results = drawingsQuery.getSelectedDrawingIds(storeState);

        expect(results.length).toEqual(2);
      });

    });


    it("getConvertingDrawings() should return the converting list", () => {
      const results = drawingsQuery.getConvertingDrawings(storeState);
      const selId = results[1].id;

      expect(results.length).toBe(2);
      expect(selId).toBe('DRAWING-EEE');
    });

    describe('getAllDrawingScales()', () => {
      it('should return the list of drawing scales', () => {
        const newDrawing = createDrawings('foo', 'bar', 'baz');
        storeState.drawings.drawingsList.push(newDrawing);
        const results = drawingsQuery.getAllDrawingScales(storeState);

        expect(results.length).toEqual(1);
        expect(results[0].drawingName).toEqual('bar');
        expect(results[0].scale).toEqual('baz');
      });

      it('should return an empty list', () => {
        storeState.drawings.loaded = false;
        const results = drawingsQuery.getAllDrawingScales(storeState);

        expect(results.length).toEqual(0);
      });
    });
    
    describe('getIsDigitalDrawing()', () => {
      it("should return true", () => {
        let selDrawing = storeState.drawings.drawingsList.find(d => d.id === storeState.drawings.selectedId);
        selDrawing.isDigitalDrawing = true;
        const result = drawingsQuery.getIsDigitalDrawing(storeState);

        expect(result).toEqual(true);
      });

      it("should return false", () => {
        let selDrawing = storeState.drawings.drawingsList.find(d => d.id === storeState.drawings.selectedId);
        selDrawing.isDigitalDrawing = false;
        const result = drawingsQuery.getIsDigitalDrawing(storeState);

        expect(result).toEqual(false);
      });
    });

    describe('getAllScales()', () => {
      it('should return the list of scales', () => {
        const results = drawingsQuery.getAllScales(storeState);

        expect(results.length).toEqual(3);
        expect(results[0].id).toEqual('veni');
      });

      it('should return an empty list', () => {
        storeState.drawings.scalesLoaded = false;
        const results = drawingsQuery.getAllScales(storeState);

        expect(results.length).toEqual(0);
      });
    });

    it("getScalesLoaded() should return the current 'scalesLoaded' status", () => {
      const result = drawingsQuery.getScalesLoaded(storeState);

      expect(result).toEqual(true);
    });

    it("getSelectedScaleId() should return the selected drawing scale ID", () => {
      const result = drawingsQuery.getSelectedScaleId(storeState);

      expect(result).toEqual('vidi');
    });

    it("getCalibratedDrawingScale() should return the calibrated drawing scale", () => {
      const result = drawingsQuery.getCalibratedDrawingScale(storeState);

      expect(result.id).toEqual('vici');
    });

    describe('getActiveDrawingScale()', () => {
      it('should return the active drawing scale', () => {
        let selDrawing = storeState.drawings.drawingsList.find(d => d.id === storeState.drawings.selectedId);
        selDrawing.scaleId = 'vici';

        const result = drawingsQuery.getActiveDrawingScale(storeState);

        expect(result.id).toEqual('vici');
      });

      it('should return undefined', () => {
        storeState.drawings.selectedId = undefined;
        storeState.drawings.scalesLoaded = false;

        const result = drawingsQuery.getActiveDrawingScale(storeState);

        expect(result).toBeUndefined();
      });
    });

    describe('getAllCalibratedDrawingScales()', () => {
      it('should not return calibrate drawing scales', () => {
        const result = drawingsQuery.getAllCalibratedDrawingScales(storeState);
        expect(result.length).toBe(0);
      });
    });

    it("disableDeleteDrawing() should return the true when selectedDrawingIds length zero", () => {
      const result = drawingsQuery.disableDeleteDrawing(storeState);
      expect(result).toEqual(true);
    });
    
    describe('getSelectedDrawingScale()', () => {
      it('should return the selected drawing scale', () => {
        const result = drawingsQuery.getSelectedDrawingScale(storeState);

        expect(result.id).toEqual('vidi');
      });

      it('should return undefined', () => {
        storeState.drawings.selectedDrawingScaleId = undefined;
        storeState.drawings.scalesLoaded = false;

        const result = drawingsQuery.getSelectedDrawingScale(storeState);

        expect(result).toBeUndefined();
      });
    });

    describe('getSuggestedScale()', () => {
      it('should return the suggested drawing scale', () => {
        storeState.drawings.calibratedDrawingScale.drawingLength = 42;

        const result = drawingsQuery.getSuggestedScale(storeState);

        expect(result.id).toEqual('vidi');
        expect(result.drawingLength).toEqual(50);
      });

      it('should return null', () => {
        storeState.drawings.calibratedDrawingScale = null;

        const result = drawingsQuery.getSuggestedScale(storeState);

        expect(result).toBeNull();
      });
    });

    describe('getAllUoMs()', () => {
      it('should return the list of UoMs', () => {
        const results = drawingsQuery.getAllUoMs(storeState);

        expect(results.length).toBe(2);
      });

      it('should return an empty list', () => {
        storeState.drawings.uomsLoaded = false;
        const results = drawingsQuery.getAllUoMs(storeState);

        expect(results.length).toEqual(0);
      });
    });

    it('should return the pending conversion list', () => {
      storeState.drawings.uomsLoaded = false;
      const results = drawingsQuery.getPendingConversions(storeState);

      expect(results.length).toEqual(0);
    });

    it('should return the conversion result list', () => {
      storeState.drawings.uomsLoaded = false;
      const results = drawingsQuery.getConversionResults(storeState);

      expect(results.length).toEqual(0);
    });
  });
});
