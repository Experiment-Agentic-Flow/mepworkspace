import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  MultiPageRunInfo,
  PendingCalibration,
  PendingCalibrationScale,
  ScaleCalibrationTool,
  scaleCalibrationToolName,
  SelectionRectangleStatus,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Action } from '@ngrx/store';
import { SharedGraphicalTakeoffActions } from './shared-graphical-takeoff.actions';
import { initialSharedGraphicalTakeoffState, sharedGraphicalTakeoffReducer } from './shared-graphical-takeoff.reducer';

describe('SharedGraphicalTakeoff Reducer', () => {
  describe('setCanvasTool', () => {
    it('should set the canvas tool', () => {
      const result = sharedGraphicalTakeoffReducer(
        { ...initialSharedGraphicalTakeoffState, mergeMode: true, splitMode: true },
        SharedGraphicalTakeoffActions.setCanvasTool({
          canvasTool: { name: AnnotationGroupType.arrow },
        })
      );

      expect(result.canvasTool).toEqual({ name: AnnotationGroupType.arrow });
      expect(result.mergeMode).toEqual(false);
      expect(result.splitMode).toEqual(false);
    });
  });

  describe('toggleAddersAndElevations', () => {
    it('should toggle the vertical length if canvas tool is length and the scale of the loaded drawing is not isometric', () => {
      const result = sharedGraphicalTakeoffReducer(
        {
          ...initialSharedGraphicalTakeoffState,
          canvasTool: { name: AnnotationGroupType.lengthTakeoff },
          loadedDrawing: { scale: { scaleType: ScaleType.Imperial } } as Drawing,
          verticalLengthEnabled: false,
        },
        SharedGraphicalTakeoffActions.toggleAddersAndElevations()
      );

      expect(result.verticalLengthEnabled).toBe(true);
    });

    it('should not toggle the vertical length if canvas tool is not length', () => {
      const result = sharedGraphicalTakeoffReducer(
        {
          ...initialSharedGraphicalTakeoffState,
          canvasTool: { name: AnnotationGroupType.arrow },
          loadedDrawing: { scale: { scaleType: ScaleType.Imperial } } as Drawing,
          verticalLengthEnabled: false,
        },
        SharedGraphicalTakeoffActions.toggleAddersAndElevations()
      );

      expect(result.verticalLengthEnabled).toBe(false);
    });

    it('should not toggle the vertical length if the scale of the loaded drawing is isometric', () => {
      const result = sharedGraphicalTakeoffReducer(
        {
          ...initialSharedGraphicalTakeoffState,
          canvasTool: { name: AnnotationGroupType.lengthTakeoff },
          loadedDrawing: { scale: { scaleType: ScaleType.NoScale } } as Drawing,
          verticalLengthEnabled: false,
        },
        SharedGraphicalTakeoffActions.toggleAddersAndElevations()
      );

      expect(result.verticalLengthEnabled).toBe(false);
    });
  });

  describe('resetActiveTool', () => {
    it('should reset the canvas tool', () => {
      const result = sharedGraphicalTakeoffReducer(
        {
          ...initialSharedGraphicalTakeoffState,
          canvasTool: { name: AnnotationGroupType.arrow },
        },
        SharedGraphicalTakeoffActions.resetCanvasTool()
      );

      expect(result.canvasTool).toBe(undefined);
    });
  });

  describe('saveSelectionRectangle', () => {
    it('should remove the rectangle from the list if exists and replace with the changed rectangle', () => {
      const updatedRectangle = <any>{
        rectCoords: { tl: { x: 10, y: 10 }, tr: { x: 20, y: 20 } },
        patternCoords: { tl: { x: 30, y: 30 }, tr: { x: 40, y: 40 } },
        id: 'rect1',
      };

      const state = {
        ...initialSharedGraphicalTakeoffState,
        selectionRectangles: <any>[
          {
            rectCoords: { tl: { x: 50, y: 50 }, tr: { x: 60, y: 60 } },
            patternCoords: { tl: { x: 70, y: 90 }, tr: { x: 80, y: 100 } },
            id: 'rect1',
          },
          {
            rectCoords: { tl: { x: 15, y: 15 }, tr: { x: 25, y: 25 } },
            patternCoords: { tl: { x: 35, y: 35 }, tr: { x: 45, y: 45 } },
            id: 'rect2',
          },
        ],
      };

      const action = SharedGraphicalTakeoffActions.saveSelectionRectangle({ rectangleToSave: updatedRectangle });
      const result = sharedGraphicalTakeoffReducer(state, action);

      expect(result.selectionRectangles).toEqual([
        {
          rectCoords: { tl: { x: 15, y: 15 }, tr: { x: 25, y: 25 } },
          patternCoords: { tl: { x: 35, y: 35 }, tr: { x: 45, y: 45 } },
          id: 'rect2',
        },
        {
          rectCoords: { tl: { x: 10, y: 10 }, tr: { x: 20, y: 20 } },
          patternCoords: { tl: { x: 30, y: 30 }, tr: { x: 40, y: 40 } },
          id: 'rect1',
        },
      ]);
    });
  });

  describe('cancelAllSelectionRectangles', () => {
    it('should clear the selection rectangles list', () => {
      const action = SharedGraphicalTakeoffActions.cancelAllSelectionRectangles();
      const state = {
        ...initialSharedGraphicalTakeoffState,
        selectionRectangles: <any>[
          {
            rectCoords: { tl: { x: 50, y: 50 }, tr: { x: 60, y: 60 } },
            patternCoords: { tl: { x: 70, y: 90 }, tr: { x: 80, y: 100 } },
            id: 'rect1',
          },
          {
            rectCoords: { tl: { x: 15, y: 15 }, tr: { x: 25, y: 25 } },
            patternCoords: { tl: { x: 35, y: 35 }, tr: { x: 45, y: 45 } },
            id: 'rect2',
          },
        ],
      };

      const result = sharedGraphicalTakeoffReducer(state, action);

      expect(result.selectionRectangles).toEqual([]);
    });
  });

  describe('cancelSelectionRectangle', () => {
    it('should remove the selection rectangle from the list', () => {
      const action = SharedGraphicalTakeoffActions.cancelSelectionRectangle({ rectangleId: 'rect1' });
      const state = {
        ...initialSharedGraphicalTakeoffState,
        selectionRectangles: <any>[
          {
            rectCoords: { tl: { x: 50, y: 50 }, tr: { x: 60, y: 60 } },
            patternCoords: { tl: { x: 70, y: 90 }, tr: { x: 80, y: 100 } },
            id: 'rect1',
          },
          {
            rectCoords: { tl: { x: 15, y: 15 }, tr: { x: 25, y: 25 } },
            patternCoords: { tl: { x: 35, y: 35 }, tr: { x: 45, y: 45 } },
            id: 'rect2',
          },
        ],
      };

      const result = sharedGraphicalTakeoffReducer(state, action);

      expect(result.selectionRectangles).toEqual([
        {
          rectCoords: { tl: { x: 15, y: 15 }, tr: { x: 25, y: 25 } },
          patternCoords: { tl: { x: 35, y: 35 }, tr: { x: 45, y: 45 } },
          id: 'rect2',
        },
      ]);
    });
  });

  describe('updateSelectionRectangleStatus', () => {
    it('should update the status and text and item id of a selection rectangle', () => {
      const action = SharedGraphicalTakeoffActions.updateSelectionRectangleStatus({
        rectangleId: 'rect1',
        status: SelectionRectangleStatus.Success,
        text: 'New Text',
        itemId: 'item1234',
      });
      const state = {
        ...initialSharedGraphicalTakeoffState,
        selectionRectangles: <any>[
          {
            rectCoords: { tl: { x: 50, y: 50 }, tr: { x: 60, y: 60 } },
            patternCoords: { tl: { x: 70, y: 90 }, tr: { x: 80, y: 100 } },
            id: 'rect1',
            status: SelectionRectangleStatus.InProgress,
            text: 'Old Text',
          },
          {
            rectCoords: { tl: { x: 15, y: 15 }, tr: { x: 25, y: 25 } },
            patternCoords: { tl: { x: 35, y: 35 }, tr: { x: 45, y: 45 } },
            id: 'rect2',
            status: SelectionRectangleStatus.NoResultsFound,
            text: 'Some Text',
          },
        ],
      };

      const result = sharedGraphicalTakeoffReducer(state, action);

      expect(result.selectionRectangles).toEqual([
        {
          rectCoords: { tl: { x: 50, y: 50 }, tr: { x: 60, y: 60 } },
          patternCoords: { tl: { x: 70, y: 90 }, tr: { x: 80, y: 100 } },
          id: 'rect1',
          status: SelectionRectangleStatus.Success,
          text: 'New Text',
          itemId: 'item1234',
        },
        {
          rectCoords: { tl: { x: 15, y: 15 }, tr: { x: 25, y: 25 } },
          patternCoords: { tl: { x: 35, y: 35 }, tr: { x: 45, y: 45 } },
          id: 'rect2',
          status: SelectionRectangleStatus.NoResultsFound,
          text: 'Some Text',
        },
      ]);
    });
  });

  describe('migrateCompanyStyles', () => {
    it('should set the progress indicator of migrating company styles', () => {
      const JOB_ID = 'job-id';
      const action = SharedGraphicalTakeoffActions.migrateCompanyStyles({
        jobId: JOB_ID,
        industry: Industry.Electrical,
      });
      const expectedState = {
        ...initialSharedGraphicalTakeoffState,
        isMigratingCompanyStylesInProgress: true,
      };

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result).toEqual(expectedState);
    });
  });

  describe('migrateCompanyStylesSuccess / migrateCompanyStylesFailure', () => {
    [
      SharedGraphicalTakeoffActions.migrateCompanyStylesFailure,
      SharedGraphicalTakeoffActions.migrateCompanyStylesSuccess,
    ].forEach((action) =>
      it(`should turn off the progress indicator of migrating company styles when ${action.type}`, () => {
        const initialState = {
          ...initialSharedGraphicalTakeoffState,
          isMigratingCompanyStylesInProgress: true,
        };

        const result = sharedGraphicalTakeoffReducer(initialState, action);

        expect(result).toEqual(initialSharedGraphicalTakeoffState);
      })
    );
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result).toBe(initialSharedGraphicalTakeoffState);
    });
  });

  describe('setPendingCalibrationScale', () => {
    it('should set pending calibration scale if canvas tool is scale calibration', () => {
      const pendingCalibrationScale = {
        drawingLength: 12.34,
        drawingUoM: { isMetric: true },
        screenLength: 3.56,
      } as PendingCalibrationScale;

      const result = sharedGraphicalTakeoffReducer(
        {
          ...initialSharedGraphicalTakeoffState,
          canvasTool: {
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
          } as ScaleCalibrationTool,
        },
        SharedGraphicalTakeoffActions.setPendingCalibrationScale({
          pendingCalibrationScale,
        })
      );

      expect((result.canvasTool as ScaleCalibrationTool)?.pendingCalibration?.scale).toBe(pendingCalibrationScale);
    });

    it('should not set pending calibration scale if canvas tool is not set', () => {
      const result = sharedGraphicalTakeoffReducer(
        { ...initialSharedGraphicalTakeoffState, canvasTool: undefined },
        SharedGraphicalTakeoffActions.setPendingCalibrationScale({
          pendingCalibrationScale: {
            drawingLength: 12.34,
            drawingUoM: { isMetric: true },
            screenLength: 3.56,
          } as PendingCalibrationScale,
        })
      );

      expect((result.canvasTool as ScaleCalibrationTool)?.pendingCalibration?.scale).toBe(undefined);
    });

    it('should not set pending calibration scale if canvas tool is not scale calibration', () => {
      const result = sharedGraphicalTakeoffReducer(
        { ...initialSharedGraphicalTakeoffState, canvasTool: { name: AnnotationGroupType.lengthTakeoff } },
        SharedGraphicalTakeoffActions.setPendingCalibrationScale({
          pendingCalibrationScale: {
            drawingLength: 12.34,
            drawingUoM: { isMetric: true },
            screenLength: 3.56,
          } as PendingCalibrationScale,
        })
      );

      expect((result.canvasTool as ScaleCalibrationTool)?.pendingCalibration?.scale).toBe(undefined);
    });
  });

  describe('setMergeMode', () => {
    it('should set merge mode', () => {
      const result = sharedGraphicalTakeoffReducer(
        initialSharedGraphicalTakeoffState,
        SharedGraphicalTakeoffActions.setMergeMode({ isMerged: true })
      );
      expect(result.mergeMode).toBe(true);
    });
  });

  describe('setSplitMode', () => {
    it('should set merge mode', () => {
      const result = sharedGraphicalTakeoffReducer(
        initialSharedGraphicalTakeoffState,
        SharedGraphicalTakeoffActions.setSplitMode({ isSplit: true })
      );
      expect(result.splitMode).toBe(true);
    });
  });

  describe('enableTakeoffEditing', () => {
    it('should set takeoffEditingEnabled with true', () => {
      const action = SharedGraphicalTakeoffActions.enableTakeoffEditing();

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.takeoffEditingEnabled).toBe(true);
    });
  });

  describe('disableTakeoffEditing', () => {
    it('should set takeoffEditingEnabled with false', () => {
      const action = SharedGraphicalTakeoffActions.disableTakeoffEditing();

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.takeoffEditingEnabled).toBe(false);
    });
  });

  describe('setPointText', () => {
    it('should set pointText', () => {
      const action = SharedGraphicalTakeoffActions.setPointText({
        showPointText: 'always',
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.pointText).toBe('always');
    });
  });

  describe('setSegmentLength', () => {
    it('should set segmentLength', () => {
      const action = SharedGraphicalTakeoffActions.setSegmentLength({
        showSegmentLengths: 'always',
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.segmentLength).toBe('always');
    });
  });

  describe('setVerticalLength', () => {
    it('should set verticalLength', () => {
      const action = SharedGraphicalTakeoffActions.setVerticalLength({
        showVerticalLengths: 'always',
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.verticalLength).toBe('always');
    });
  });

  describe('annotationGroupsLoaded', () => {
    it('should set loadedAnnotationGroups', () => {
      const annotationGroups = [
        { id: 'group-1', annotations: [] },
        { id: 'group-2', annotations: [] },
      ] as any[];
      const action = SharedGraphicalTakeoffActions.annotationGroupsLoaded({
        annotationGroups,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.loadedAnnotationGroups).toEqual(annotationGroups);
    });
  });

  describe('toggleAnnotations', () => {
    it('should set toggleAnnotations with false', () => {
      const action = SharedGraphicalTakeoffActions.toggleAnnotations();

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.areAnnotationsHidden).toBe(!initialSharedGraphicalTakeoffState.areAnnotationsHidden);
    });
  });

  describe('setTakeoffInProgress', () => {
    it('should set takeoffInProgress', () => {
      const action = SharedGraphicalTakeoffActions.setTakeoffInProgress({
        takeoffInProgress: { takeoffId: 'takeoff-id' } as TakeoffInProgress,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.takeoffInProgress).toEqual({ takeoffId: 'takeoff-id' } as TakeoffInProgress);
    });
  });

  describe('clearTakeoffInProgress', () => {
    it('should set takeoffInProgress with null', () => {
      const action = SharedGraphicalTakeoffActions.clearTakeoffInProgress();

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.takeoffInProgress).toBe(null);
    });
  });

  describe('setMultiPageRunInfo', () => {
    it('should set multiPageRunInfo', () => {
      const action = SharedGraphicalTakeoffActions.setMultiPageRunInfo({
        multiPageRunInfo: { groupId: 'group-id' } as MultiPageRunInfo,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.multiPageRunInfo).toEqual({ groupId: 'group-id' } as MultiPageRunInfo);
    });
  });

  describe('clearMultiPageRunInfo', () => {
    it('should set multiPageRunInfo with null', () => {
      const action = SharedGraphicalTakeoffActions.clearMultiPageRunInfo();

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.multiPageRunInfo).toBe(null);
    });
  });

  describe('toggleIsInitializedCanvasManager', () => {
    it('should set isInitializedCanvasManager', () => {
      const action = SharedGraphicalTakeoffActions.toggleIsInitializedCanvasManager({
        initialize: true,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.isInitializedCanvasManager).toBe(true);
    });
  });

  describe('toggleIsCanvasViewportSet', () => {
    it('should set isCanvasViewportSet', () => {
      const action = SharedGraphicalTakeoffActions.toggleIsCanvasViewportSet({
        isSet: true,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.isCanvasViewportSet).toBe(true);
    });
  });

  describe('toggleAddImageNoProjectPopup', () => {
    it('should toggle showAddImageNoProjectPopup', () => {
      const result = sharedGraphicalTakeoffReducer(
        initialSharedGraphicalTakeoffState,
        SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup(true)
      );

      expect(result.showAddImageNoProjectPopup).toBe(true);
    });
  });

  describe('setLoadedDrawing', () => {
    it('should set the loaded drawing', () => {
      const drawing: Drawing = { id: 'drawingId' } as Drawing;
      const action = SharedGraphicalTakeoffActions.setLoadedDrawing({ drawing });

      const result = sharedGraphicalTakeoffReducer(
        { ...initialSharedGraphicalTakeoffState, mergeMode: true, splitMode: true },
        action
      );

      expect(result.loadedDrawing).toEqual(drawing);
      expect(result.mergeMode).toEqual(false);
      expect(result.splitMode).toEqual(false);
    });
  });

  describe('setDpi', () => {
    it('should set the DPI', () => {
      const dpi = 100;
      const action = SharedGraphicalTakeoffActions.setDpi({ dpi });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.dpi).toBe(dpi);
    });
  });
});
