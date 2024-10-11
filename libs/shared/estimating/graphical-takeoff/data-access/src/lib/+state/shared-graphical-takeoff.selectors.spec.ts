import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';
import {
  SharedGraphicalTakeoffPartialState,
  initialSharedGraphicalTakeoffState,
  sharedGraphicalTakeoffAdapter,
} from './shared-graphical-takeoff.reducer';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

describe('SharedGraphicalTakeoff Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const createSharedGraphicalTakeoffEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    }) as SharedGraphicalTakeoffEntity;

  let state: SharedGraphicalTakeoffPartialState;

  beforeEach(() => {
    state = {
      sharedGraphicalTakeoff: sharedGraphicalTakeoffAdapter.setAll(
        [
          createSharedGraphicalTakeoffEntity('PRODUCT-AAA'),
          createSharedGraphicalTakeoffEntity('PRODUCT-BBB'),
          createSharedGraphicalTakeoffEntity('PRODUCT-CCC'),
        ],
        {
          ...initialSharedGraphicalTakeoffState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
          isMigratingCompanyStylesInProgress: true,
          showAddImageNoProjectPopup: true,
          canvasMode: MODES.select,
          setPendingCalibration: { drawingId: 'drawingId' },
          loadedDrawing: {
            id: 'drawingId',
            name: 'drawingName',
            scale: {
              screenLength: 100,
              drawingLength: 100,
              scaleType: ScaleType.Imperial,
              screenUoM: { isMetric: false, name: 'ft' },
              drawingUoM: { isMetric: false, name: 'ft' },
            } as Scale,
          } as Drawing,
          takeoffEditingDisabled: false,
          polarMode: false,
          isInitializedCanvasManager: false,
          isCanvasViewportSet: false,
          isCrossHairEnabled: false,
        }
      ),
    };
  });

  it('getMigratingCompanyStylesProgress() should return the current "isMigratingCompanyStylesInProgress" state', () => {
    const result = SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress(state);

    expect(result).toBe(true);
  });

  it('getShowAddImageNoProjectPopup() should return showAddImageNoProjectPopup value', () => {
    const result = SharedGraphicalTakeoffSelectors.getShowAddImageNoProjectPopup(state);
    expect(result).toBe(true);
  });

  it('getCanvasMode() should return canvasMode value', () => {
    const result = SharedGraphicalTakeoffSelectors.getCanvasMode(state);
    expect(result).toBe(MODES.select);
  });

  it('getPendingCalibration() should return showScaleCalibratePane value', () => {
    const result = SharedGraphicalTakeoffSelectors.getPendingCalibration(state);
    expect(result).toEqual({ drawingId: 'drawingId' });
  });

  it('getTakeoffEditingDisabled() should return takeoffEditingDisabled value', () => {
    const result = SharedGraphicalTakeoffSelectors.getTakeoffEditingDisabled(state);
    expect(result).toEqual(false);
  });

  it('getPolarMode() should return polarMode value', () => {
    const result = SharedGraphicalTakeoffSelectors.getPolarMode(state);
    expect(result).toEqual(false);
  });

  it('getIsInitializedCanvasManager() should return isInitializedCanvasManager value', () => {
    const result = SharedGraphicalTakeoffSelectors.getIsInitializedCanvasManager(state);
    expect(result).toEqual(false);
  });

  it('getIsCanvasViewportSet() should return isCanvasViewportSet value', () => {
    const result = SharedGraphicalTakeoffSelectors.getIsCanvasViewportSet(state);
    expect(result).toEqual(false);
  });

  it('getIsCrossHairEnabled() should return isCrossHairEnabled value', () => {
    const result = SharedGraphicalTakeoffSelectors.getIsCrossHairEnabled(state);
    expect(result).toEqual(false);
  });

  describe('getLoadedDrawing', () => {
    it('should return the current loadedDrawing', () => {
      const result = SharedGraphicalTakeoffSelectors.getLoadedDrawing(state);

      expect(result).toEqual({
        id: 'drawingId',
        name: 'drawingName',
        scale: {
          screenLength: 100,
          drawingLength: 100,
          scaleType: ScaleType.Imperial,
          screenUoM: { isMetric: false, name: 'ft' },
          drawingUoM: { isMetric: false, name: 'ft' },
        } as Scale,
      } as Drawing);
    });
  });

  describe('getLoadedDrawingId', () => {
    it('should return the current loadedDrawing id', () => {
      const result = SharedGraphicalTakeoffSelectors.getLoadedDrawingId(state);

      expect(result).toBe('drawingId');
    });
  });

  describe('getLoadedDrawingName', () => {
    it('should return the current loadedDrawing name', () => {
      const result = SharedGraphicalTakeoffSelectors.getLoadedDrawingName(state);

      expect(result).toBe('drawingName');
    });
  });

  describe('getLoadedDrawingScale', () => {
    it('should return the current loadedDrawing scale', () => {
      const result = SharedGraphicalTakeoffSelectors.getLoadedDrawingScale(state);

      expect(result).toEqual({
        screenLength: 100,
        drawingLength: 100,
        scaleType: ScaleType.Imperial,
        screenUoM: { isMetric: false, name: 'ft' },
        drawingUoM: { isMetric: false, name: 'ft' },
      } as Scale);
    });
  });

  describe('getDpi', () => {
    it('should return the current dpi', () => {
      const result = SharedGraphicalTakeoffSelectors.getDpi(state);

      expect(result).toBe(96);
    });
  });

  describe('getLoadedDrawingScaleMultiplier', () => {
    it('should return the current loadedDrawing scale multiplier when scale is NoScale', () => {
      state.sharedGraphicalTakeoff.loadedDrawing.scale.scaleType = ScaleType.NoScale;
      const result = SharedGraphicalTakeoffSelectors.getLoadedDrawingScaleMultiplier(state);

      expect(result).toBe(1);
    });

    it('should return the current loadedDrawing scale multiplier when scale is Imperial', () => {
      const result = SharedGraphicalTakeoffSelectors.getLoadedDrawingScaleMultiplier(state);

      expect(result).toBe(0.010416666666666666);
    });

    it('should return the current loadedDrawing scale multiplier when scale is Metric', () => {
      state.sharedGraphicalTakeoff.loadedDrawing.scale.screenUoM.isMetric = true;
      const result = SharedGraphicalTakeoffSelectors.getLoadedDrawingScaleMultiplier(state);

      expect(result).toBe(0.026458333333333334);
    });
  });
});
