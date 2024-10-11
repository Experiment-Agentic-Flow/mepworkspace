import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Action } from '@ngrx/store';
import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import {
  initialSharedGraphicalTakeoffState,
  sharedGraphicalTakeoffReducer,
  SharedGraphicalTakeoffState,
} from './shared-graphical-takeoff.reducer';

describe('SharedGraphicalTakeoff Reducer', () => {
  describe('migrateCompanyStyles', () => {
    it('should set the progress indicator of migrating company styles', () => {
      const JOB_ID = 'job-id';
      const action = SharedGraphicalTakeoffActions.migrateCompanyStyles({
        jobId: JOB_ID,
        industry: DiscriminatorIndustry.Electrical,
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

  describe('setPendingCalibration', () => {
    it('should set showAddImageNoProjectPopup to drawingID', () => {
      const calibration = { drawingId: 'drawingId' };
      const action = SharedGraphicalTakeoffActions.setPendingCalibration({ calibration });

      const result: SharedGraphicalTakeoffState = sharedGraphicalTakeoffReducer(
        initialSharedGraphicalTakeoffState,
        action
      );

      expect(result.setPendingCalibration).toEqual(calibration);
    });

    it('should set showAddImageNoProjectPopup to save and cancel callbacks', () => {
      const calibration = { saveCallback: () => {}, cancelCallback: () => {} };
      const action = SharedGraphicalTakeoffActions.setPendingCalibration({ calibration });

      const result: SharedGraphicalTakeoffState = sharedGraphicalTakeoffReducer(
        initialSharedGraphicalTakeoffState,
        action
      );

      expect(result.setPendingCalibration).toEqual(calibration);
    });
  });

  describe('disableTakeoffEditing', () => {
    it('should set takeoffEditingDisabled', () => {
      const action = SharedGraphicalTakeoffActions.disableTakeoffEditing({
        disable: true,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.takeoffEditingDisabled).toBe(true);
    });
  });

  describe('setPolarMode', () => {
    it('should set polarMode', () => {
      const action = SharedGraphicalTakeoffActions.setPolarMode({
        isActive: true,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.polarMode).toBe(true);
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

  describe('toggleIsCrossHairEnabled', () => {
    it('should set isCrossHairEnabled', () => {
      const action = SharedGraphicalTakeoffActions.toggleIsCrossHairEnabled({
        isEnabled: true,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.isCrossHairEnabled).toBe(true);
    });
  });

  describe('changeCanvasMode', () => {
    it('should change the canvas mode', () => {
      const action = SharedGraphicalTakeoffActions.changeCanvasMode({
        mode: MODES.select,
      });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.canvasMode).toBe(MODES.select);
    });
  });

  describe('setLoadedDrawing', () => {
    it('should set the loaded drawing', () => {
      const drawing: Drawing = { id: 'drawingId' } as Drawing;
      const action = SharedGraphicalTakeoffActions.setLoadedDrawing({ drawing });

      const result = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);

      expect(result.loadedDrawing).toEqual(drawing);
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
