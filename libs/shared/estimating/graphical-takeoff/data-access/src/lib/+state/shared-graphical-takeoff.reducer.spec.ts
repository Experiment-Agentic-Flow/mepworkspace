import { Action } from '@ngrx/store';

import * as SharedGraphicalTakeoffActions from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffEntity } from './shared-graphical-takeoff.models';
import {
  initialSharedGraphicalTakeoffState,
  sharedGraphicalTakeoffReducer,
  SharedGraphicalTakeoffState,
} from './shared-graphical-takeoff.reducer';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('SharedGraphicalTakeoff Reducer', () => {
  const createSharedGraphicalTakeoffEntity = (id: string, name = ''): SharedGraphicalTakeoffEntity => ({
    id,
    name: name || `name-${id}`,
  });

  describe('valid SharedGraphicalTakeoff actions', () => {
    it('loadSharedGraphicalTakeoffSuccess should return the list of known SharedGraphicalTakeoff', () => {
      const sharedGraphicalTakeoff = [
        createSharedGraphicalTakeoffEntity('PRODUCT-AAA'),
        createSharedGraphicalTakeoffEntity('PRODUCT-zzz'),
      ];
      const action = SharedGraphicalTakeoffActions.loadSharedGraphicalTakeoffSuccess({ sharedGraphicalTakeoff });

      const result: SharedGraphicalTakeoffState = sharedGraphicalTakeoffReducer(
        initialSharedGraphicalTakeoffState,
        action
      );

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('migrateCompanyStyles', () => {
    it('should set the progress indicator of migrating company styles', () => {
      const JOB_ID = 'job-id';
      const action = SharedGraphicalTakeoffActions.migrateCompanyStyles({ jobId: JOB_ID, industry: DiscriminatorIndustry.Electrical });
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

  it('toggleRenameCurrentDrawingForm should set showRenameCurrentDrawingForm to true', () => {
    const action = SharedGraphicalTakeoffActions.toggleRenameCurrentDrawingForm(true);
    const result: SharedGraphicalTakeoffState = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);
    expect(result.showRenameCurrentDrawingForm).toBe(true);
  });

  it('toggleAddImageWithoutConnectPopup should set showAddImageNoProjectPopup to true', () => {
    const action = SharedGraphicalTakeoffActions.toggleAddImageWithoutConnectPopup(true);

    const result: SharedGraphicalTakeoffState = sharedGraphicalTakeoffReducer(initialSharedGraphicalTakeoffState, action);
    
    expect(result.showAddImageNoProjectPopup).toBe(true);
  });

});
