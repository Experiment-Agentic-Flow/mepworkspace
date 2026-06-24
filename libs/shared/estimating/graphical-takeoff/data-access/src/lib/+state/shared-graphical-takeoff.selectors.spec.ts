import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { getDefaultScale, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  MultiPageRunInfo,
  PendingCalibration,
  PendingCalibrationScale,
  scaleCalibrationToolName,
  SelectionRectangleStatus,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
        verticalLengthEnabled: false,
        canvasTool: undefined,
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
        takeoffEditingEnabled: false,
        isInitializedCanvasManager: false,
        isCanvasViewportSet: false,
        pointText: 'always',
        segmentLength: 'whenSelected',
        verticalLength: 'always',
        areAnnotationsHidden: false,
        takeoffInProgress: {} as TakeoffInProgress,
        multiPageRunInfo: {} as MultiPageRunInfo,
        selectionRectangles: [{ id: '123456' } as any],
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

  it('getSelectionRectangles() should return the list of selection rectangles', () => {
    const result = SharedGraphicalTakeoffSelectors.getSelectionRectangles(state);
    expect(result).toEqual([{ id: '123456' }]);
  });

  it('getSelectionRectangleInProgress() should return the selection rectangle that currently has a status of inProgress', () => {
    const newState = {
      [SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY]: {
        ...state[SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY],
        selectionRectangles: [
          { id: '123456', status: SelectionRectangleStatus.InProgress } as any,
          { id: '654321', status: SelectionRectangleStatus.Success } as any,
        ],
      },
    };

    const result = SharedGraphicalTakeoffSelectors.getSelectionRectangleInProgress(newState);

    expect(result).toEqual({ id: '123456', status: SelectionRectangleStatus.InProgress });
  });

  it('getSelectionRectangleInProgress() should return the selection rectangle that currently has a status of NoResultsFound', () => {
    const newState = {
      [SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY]: {
        ...state[SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY],
        selectionRectangles: [
          { id: '123456', status: SelectionRectangleStatus.NoResultsFound } as any,
          { id: '654321', status: SelectionRectangleStatus.Success } as any,
        ],
      },
    };

    const result = SharedGraphicalTakeoffSelectors.getSelectionRectangleInProgress(newState);

    expect(result).toEqual({ id: '123456', status: SelectionRectangleStatus.NoResultsFound });
  });

  it('getSelectionRectangleInProgress() should return null when no rectangles have InProgress or NoResultsFound status', () => {
    const newState = {
      [SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY]: {
        ...state[SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY],
        selectionRectangles: [
          { id: '123456', status: SelectionRectangleStatus.Success } as any,
          { id: '654321', status: SelectionRectangleStatus.Success } as any,
        ],
      },
    };

    const result = SharedGraphicalTakeoffSelectors.getSelectionRectangleInProgress(newState);

    expect(result).toBeNull();
  });

  it('getVerticalLengthEnabled() should return verticalLengthEnabled value', () => {
    const result = SharedGraphicalTakeoffSelectors.getVerticalLengthEnabled(state);
    expect(result).toBe(false);
  });

  describe('getPendingCalibration', () => {
    it('should return the pendingCalibration if canvas tool is scale calibration', () => {
      state[SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY].canvasTool = {
        name: scaleCalibrationToolName,
        pendingCalibration: {
          drawingId: 'drawingId',
          scale: {
            drawingUoM: {
              isMetric: false,
            },
            drawingLength: 12.34,
          } as PendingCalibrationScale,
        } as PendingCalibration,
      };

      const result = SharedGraphicalTakeoffSelectors.getPendingCalibration(state);

      expect(result).toEqual({
        drawingId: 'drawingId',
        scale: {
          drawingUoM: {
            isMetric: false,
          },
          drawingLength: 12.34,
        } as PendingCalibrationScale,
      } as PendingCalibration);
    });

    it('should return undefined if canvas tool is not scale calibration', () => {
      state[SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY].canvasTool = {
        name: AnnotationGroupType.lengthTakeoff,
      };

      const result = SharedGraphicalTakeoffSelectors.getPendingCalibration(state);

      expect(result).toEqual(undefined);
    });

    it('should return undefined if canvas tool is not set', () => {
      state[SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY].canvasTool = undefined;

      const result = SharedGraphicalTakeoffSelectors.getPendingCalibration(state);

      expect(result).toEqual(undefined);
    });
  });

  it('getTakeoffEditingEnabled() should return takeoffEditingEnabled value', () => {
    const result = SharedGraphicalTakeoffSelectors.getTakeoffEditingEnabled(state);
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

  it('getPointText() should return pointText value', () => {
    const result = SharedGraphicalTakeoffSelectors.getPointText(state);
    expect(result).toEqual('always');
  });

  it('getSegmentLength() should return segmentLength value', () => {
    const result = SharedGraphicalTakeoffSelectors.getSegmentLength(state);
    expect(result).toEqual('whenSelected');
  });

  it('getVerticalLength() should return verticalLength value', () => {
    const result = SharedGraphicalTakeoffSelectors.getVerticalLength(state);
    expect(result).toEqual('always');
  });

  it('getLoadedAnnotationGroups() should return loadedAnnotationGroups', () => {
    const result = SharedGraphicalTakeoffSelectors.getLoadedAnnotationGroups(state);
    expect(result).toEqual([]);
  });

  it('getAreAnnotationsHidden() should return areAnnotationsHidden', () => {
    const result = SharedGraphicalTakeoffSelectors.getAreAnnotationsHidden(state);
    expect(result).toEqual(false);
  });

  it('getTakeoffInProgress() should return takeoffInProgress', () => {
    const result = SharedGraphicalTakeoffSelectors.getTakeoffInProgress(state);
    expect(result).toEqual({} as TakeoffInProgress);
  });

  it('getMultiPageRunInfo() should return multiPageRunInfo', () => {
    const result = SharedGraphicalTakeoffSelectors.getMultiPageRunInfo(state);
    expect(result).toEqual({} as MultiPageRunInfo);
  });

  it('getIsMultiPageRunInProgress() should return the boolean value of group id from multiPageRunInfo', () => {
    state.sharedGraphicalTakeoff.multiPageRunInfo = { groupId: 'group-id' } as MultiPageRunInfo;
    const result = SharedGraphicalTakeoffSelectors.getIsMultiPageRunInProgress(state);
    expect(result).toEqual(true);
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
