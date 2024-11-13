import { getDefaultScale, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import {
  initialSharedGraphicalTakeoffState,
  SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY,
  SharedGraphicalTakeoffPartialState,
} from './shared-graphical-takeoff.reducer';
import * as SharedGraphicalTakeoffSelectors from './shared-graphical-takeoff.selectors';

describe('SharedGraphicalTakeoff Selectors', () => {
  let state: SharedGraphicalTakeoffPartialState;

  beforeEach(() => {
    state = {
      [SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY]: {
        ...initialSharedGraphicalTakeoffState,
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
      },
    };
  });

  it('getMigratingCompanyStylesProgress() should return the current "isMigratingCompanyStylesInProgress" state', () => {
    const result = SharedGraphicalTakeoffSelectors.getMigratingCompanyStylesProgress(state);

    expect(result).toBe(true);
  });

  it('getMergeMode() should return mergeMode value', () => {
    const result = SharedGraphicalTakeoffSelectors.getMergeMode(state);
    expect(result).toBe(false);
  });

  it('getSplitMode() should return mergeMode value', () => {
    const result = SharedGraphicalTakeoffSelectors.getSplitMode(state);
    expect(result).toBe(false);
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

    it('should return default scale when loadedDrawing is not set', () => {
      state.sharedGraphicalTakeoff.loadedDrawing = undefined;

      const result = SharedGraphicalTakeoffSelectors.getLoadedDrawingScale(state);

      expect(result).toEqual(getDefaultScale('noScaleText'));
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
