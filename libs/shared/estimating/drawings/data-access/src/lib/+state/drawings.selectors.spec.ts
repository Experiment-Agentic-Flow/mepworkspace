import { TestBed } from '@angular/core/testing';
import { Scale, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ConnectFileOrFolderItem, Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { DrawingsState } from './drawings.reducer';
import { drawingsQuery } from './drawings.selectors';

describe('Drawings Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const createDrawings = (id: string, name = '', scaleId = ''): Drawing =>
    ({
      id: id,
      name: name,
      scaleId: scaleId,
    } as any);

  const createScales = (id: string, length: number = 0, scaleType = 0, drawingId = null): Scale =>
    ({
      id: id,
      drawingLength: length,
      drawingUoM: { isMetric: true },
      scaleType: scaleType,
      drawingId: drawingId,
    } as any);

  const createUoMs = (id: string): UnitOfMeasure =>
    ({
      id: id,
      name: 'name',
      abbreviation: 'abbr',
      isMetric: true,
    } as any);

  let storeState: { drawings: DrawingsState };

  beforeEach(() => {
    const stateService = MockService(StateService);
    stateService.selectedEstimateId$ = of('estimate-id');

    TestBed.configureTestingModule({
      providers: [{ provide: StateService, useFactory: () => stateService }],
    });

    storeState = {
      drawings: {
        drawingsList: [createDrawings('DRAWING-AAA'), createDrawings('DRAWING-BBB'), createDrawings('DRAWING-CCC')],
        selectedId: 'DRAWING-BBB',
        error: ERROR_MSG,
        loaded: true,
        uomsLoaded: true,
        scalesLoaded: true,
        convertingList: [createDrawings('DRAWING-DDD'), createDrawings('DRAWING-EEE')],
        selectedDrawingScaleId: 'vidi',
        calibratedDrawingScale: createScales('vici'),
        scales: [createScales('veni', 5), createScales('vidi', 50)],
        selectedUoMId: 'r2d2',
        uoms: [createUoMs('r2d2'), createUoMs('c3p0')],
        selectedDrawingIds: [],
        pendingConversions: [],
        conversionResults: [],
        isDrawingSwapComplete: false,
        isDrawingSwapError: false,
        activeSort: { sortBy: 'scale', sortOrder: 'asc' },
        drawingsListFilterText: '',
        drawingOverlayList: [],
        connectFolderDropdownSelectedValue: null,
        connectSelectedDrawingFiles: null,
      } as DrawingsState,
    };
  });

  describe('getAllDrawings()', () => {
    it('should return the list of drawings', () => {
      const results = drawingsQuery.getAllDrawings(storeState);
      const selId = results[1].id;

      expect(results.length).toBe(3);
      expect(selId).toBe('DRAWING-BBB');
    });

    it('should return list of drawings as desc order when sortOrder is desc', () => {
      const drawings = [{ id: 'drawing-1' }, { id: 'drawing-3' }, { id: 'drawing-2' }] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: { sortBy: 'id', sortOrder: 'desc' },
        },
      };

      const results = drawingsQuery.getAllDrawings(storeState);
      expect(results.length).toBe(3);
      expect(results).toEqual([{ id: 'drawing-3' }, { id: 'drawing-2' }, { id: 'drawing-1' }] as Drawing[]);
    });

    it('should place the "No drawing" drawing at the start of the list-sort by order', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, name: 'Drawing Page 10' },
        { id: 'drawing-1', order: 2, name: 'Drawing Page 2' },
        { id: 'drawing-1', order: 3, name: 'Drawing Page 1' },
        { id: 'noDrawing', order: 1000000, name: 'No Drawing' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: { sortBy: 'order', sortOrder: 'asc' },
        },
      };
      const results = drawingsQuery.getAllDrawings(storeState);
      expect(results[0].name).toEqual('No Drawing');
    });

    it('should place the "No drawing" drawing at the start of the list-sort by scale', () => {
      const drawings = [
        { id: 'drawing-1', order: 1, name: 'Drawing Page 10' },
        { id: 'drawing-1', order: 2, name: 'Drawing Page 2' },
        { id: 'drawing-1', order: 3, name: 'Drawing Page 1' },
        { id: 'noDrawing', order: 1000000, name: 'No Drawing' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: { sortBy: 'scale', sortOrder: 'asc' },
        },
      };
      const results = drawingsQuery.getAllDrawings(storeState);
      expect(results[0].name).toEqual('No Drawing');
    });

    it('should return list of drawings as asc order when sortOrder is asc', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing Page 10' },
        { id: 'drawing-1', name: 'Drawing Page 2' },
        { id: 'drawing-1', name: 'Drawing Page 1' },
        { id: 'drawing-1', name: 'Drawing Page 12' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: { sortBy: 'scale', sortOrder: 'asc' },
        },
      };

      const results = drawingsQuery.getAllDrawings(storeState);
      expect(results.length).toBe(4);
      expect(results).toEqual([
        { id: 'drawing-1', name: 'Drawing Page 1' },
        { id: 'drawing-1', name: 'Drawing Page 2' },
        { id: 'drawing-1', name: 'Drawing Page 10' },
        { id: 'drawing-1', name: 'Drawing Page 12' },
      ] as Drawing[]);
    });

    it('should return list of drawings as desc order when sortOrder is desc and values are equal in list', () => {
      const drawings = [
        { id: 'drawing-1', name: 'Drawing Page 10' },
        { id: 'drawing-1', name: 'Drawing Page 2' },
        { id: 'drawing-1', name: 'Drawing Page 1' },
        { id: 'drawing-1', name: 'Drawing Page 12' },
      ] as Drawing[];
      storeState = {
        drawings: {
          ...storeState.drawings,
          drawingsList: drawings,
          activeSort: { sortBy: 'scale', sortOrder: 'desc' },
        },
      };

      const results = drawingsQuery.getAllDrawings(storeState);
      expect(results.length).toBe(4);
      expect(results).toEqual([
        { id: 'drawing-1', name: 'Drawing Page 12' },
        { id: 'drawing-1', name: 'Drawing Page 10' },
        { id: 'drawing-1', name: 'Drawing Page 2' },
        { id: 'drawing-1', name: 'Drawing Page 1' },
      ] as Drawing[]);
    });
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

  it('getActiveSort() should return the current active sort storeState', () => {
    const result = drawingsQuery.getActiveSort(storeState);

    expect(result).toEqual({ sortBy: 'scale', sortOrder: 'asc' });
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

  it('getConvertingDrawings() should return the converting list', () => {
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
    it('should return true', () => {
      const selDrawing = storeState.drawings.drawingsList.find((d) => d.id === storeState.drawings.selectedId);
      selDrawing.isDigitalDrawing = true;
      const result = drawingsQuery.getIsDigitalDrawing(storeState);

      expect(result).toEqual(true);
    });

    it('should return false', () => {
      const selDrawing = storeState.drawings.drawingsList.find((d) => d.id === storeState.drawings.selectedId);
      selDrawing.isDigitalDrawing = false;
      const result = drawingsQuery.getIsDigitalDrawing(storeState);

      expect(result).toEqual(false);
    });
  });

  describe('getAllScales()', () => {
    it('should return the list of scales', () => {
      const results = drawingsQuery.getAllScales(storeState);

      expect(results.length).toEqual(2);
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

  it('getSelectedScaleId() should return the selected drawing scale ID', () => {
    const result = drawingsQuery.getSelectedScaleId(storeState);

    expect(result).toEqual('vidi');
  });

  it('getCalibratedDrawingScale() should return the calibrated drawing scale', () => {
    const result = drawingsQuery.getCalibratedDrawingScale(storeState);

    expect(result.id).toEqual('vici');
  });

  describe('getActiveDrawingScale()', () => {
    it('should return the active drawing scale', () => {
      let selDrawing = storeState.drawings.drawingsList.find((d) => d.id === storeState.drawings.selectedId);
      selDrawing.scaleId = 'vidi';

      const result = drawingsQuery.getActiveDrawingScale(storeState);

      expect(result.id).toEqual('vidi');
    });

    it('should return undefined', () => {
      storeState.drawings.selectedId = undefined;
      storeState.drawings.scalesLoaded = false;

      const result = drawingsQuery.getActiveDrawingScale(storeState);

      expect(result).toBeUndefined();
    });

    it('should return the scale directly from the drawing if it exists', () => {
      let selDrawing = storeState.drawings.drawingsList.find((d) => d.id === storeState.drawings.selectedId);
      let testScale = <Scale>{ name: 'testScale' };
      selDrawing.scale = testScale;

      const result = drawingsQuery.getActiveDrawingScale(storeState);

      expect(result).toEqual(testScale);
    });
  });

  describe('getAllCalibratedDrawingScales()', () => {
    it('should return only calibrated drawing scales from drawings', () => {
      const scale1 = createScales('scale1', 50, 3);
      storeState.drawings.drawingsList[0].scale = scale1;
      storeState.drawings.drawingsList[0].scaleId = scale1.id;
      const scale2 = createScales('scale2', 100, 3);
      storeState.drawings.drawingsList[1].scale = scale2;
      storeState.drawings.drawingsList[1].scaleId = scale2.id;
      const scale3 = createScales('nonCalibrated', 150, 2);
      storeState.drawings.drawingsList[2].scale = scale3;
      storeState.drawings.drawingsList[2].scaleId = scale3.id;

      const result = drawingsQuery.getAllCalibratedDrawingScales(storeState);

      expect(result.length).toBe(2);
      expect(result[0].id).toBe('scale1');
      expect(result[1].id).toBe('scale2');
    });

    it('should return only unique calibrated drawing scales from drawings', () => {
      const scale1 = createScales('scale1', 50, 3);
      storeState.drawings.drawingsList[0].scale = scale1;
      storeState.drawings.drawingsList[0].scaleId = scale1.id;
      storeState.drawings.drawingsList[1].scale = scale1;
      storeState.drawings.drawingsList[1].scaleId = scale1.id;

      const result = drawingsQuery.getAllCalibratedDrawingScales(storeState);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('scale1');
    });

    it('should return calibrated scales from the scales list', () => {
      const oldCalibratedScale = createScales('oldCalibratedScale', 100, 0, 'DRAWING-AAA');
      storeState.drawings.scales.push(oldCalibratedScale);

      const result = drawingsQuery.getAllCalibratedDrawingScales(storeState);

      expect(result.length).toBe(1);
      expect(result[0].id).toBe('oldCalibratedScale');
    });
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

  it('should return the busy status', () => {
    storeState.drawings.busy = true;
    const result = drawingsQuery.getBusy(storeState);
    expect(result).toBe(true);
  });

  it('should return the drawing swap completion status', () => {
    storeState.drawings.isDrawingSwapComplete = true;
    const result = drawingsQuery.getIsDrawingSwapComplete(storeState);
    expect(result).toBe(true);
  });

  it('should return the drawing swap error status', () => {
    storeState.drawings.isDrawingSwapError = true;
    const result = drawingsQuery.getIsDrawingSwapError(storeState);
    expect(result).toBe(true);
  });

  it('should return the success status of fetching and updating drawings with annotations', () => {
    storeState.drawings.isLoadDrawingsWithAnnotationsSuccess = true;
    const result = drawingsQuery.getLoadDrawingsWithAnnotationsSuccess(storeState);
    expect(result).toBe(true);
  });

  describe('getDrawingFilterText', () => {
    it('should return the text from state used to filter the drawings list', () => {
      storeState.drawings.drawingsListFilterText = 'searchText';

      const result = drawingsQuery.getDrawingsListFilterText(storeState);

      expect(result).toEqual('searchText');
    });
  });

  describe('getDrawingOverlayList', () => {
    it('should return the drawingOverlayList from state', () => {
      storeState.drawings.drawingOverlayList = [{ name: 'Test' } as DrawingOverlay];

      const result = drawingsQuery.getDrawingOverlayList(storeState);

      expect(result).toEqual([{ name: 'Test' } as DrawingOverlay]);
    });
  });

  describe('getConnectFolderDropdownSelectedValue()', () => {
    it('should return the connectFolderDropdownSelectedValue from state', () => {
      storeState.drawings.connectFolderDropdownSelectedValue = <ConnectFileOrFolderItem>{
        id: 'connect-file-folder-id',
      };

      const result = drawingsQuery.getConnectFolderDropdownSelectedValue(storeState);

      expect(result).toEqual(<ConnectFileOrFolderItem>{ id: 'connect-file-folder-id' });
    });
  });

  describe('getConnectSelectedDrawingFiles()', () => {
    it('should return the connectSelectedDrawingFiles from state', () => {
      storeState.drawings.connectSelectedDrawingFiles = <ConnectFileOrFolderItem[]>[
        {
          id: 'connect-file-folder-id',
        },
      ];

      const result = drawingsQuery.getConnectSelectedDrawingFiles(storeState);

      expect(result).toEqual(<ConnectFileOrFolderItem[]>[{ id: 'connect-file-folder-id' }]);
    });
  });
});
