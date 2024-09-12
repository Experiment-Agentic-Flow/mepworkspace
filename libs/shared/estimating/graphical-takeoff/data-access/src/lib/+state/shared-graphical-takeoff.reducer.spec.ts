import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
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

  it('toggleAddImageNoProjectPopup should set showAddImageNoProjectPopup to true', () => {
    const action = SharedGraphicalTakeoffActions.toggleAddImageNoProjectPopup(true);

    const result: SharedGraphicalTakeoffState = sharedGraphicalTakeoffReducer(
      initialSharedGraphicalTakeoffState,
      action
    );

    expect(result.showAddImageNoProjectPopup).toBe(true);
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
});
