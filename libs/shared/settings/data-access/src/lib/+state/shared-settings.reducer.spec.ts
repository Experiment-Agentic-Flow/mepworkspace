
import * as sharedSettingsActions from '../+state/shared-settings.actions';

import { UserSettingsState, initialState, reducer } from './shared-settings.reducer';

describe('SharedSettingsDataAccess Reducer', () => {

  beforeEach(() => {});

  describe('default', () => {
    it('should return init state', () => {
      const action = {} as any;
      const newState: UserSettingsState = reducer(undefined, action);

      expect(newState).toEqual(initialState);
    });
  });

  describe('loadAllScales', () => {
    it('should set scalesLoading to true', () => {
      const action = sharedSettingsActions.loadAllScales();
      const result: UserSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.scalesLoading).toEqual(true);
    });
  });

  describe('loadAllScalesFailed', () => {
    it('should set scalesLoading to false', () => {
      const action = sharedSettingsActions.loadAllScalesFailed();
      const result: UserSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.scalesLoading).toEqual(false);
    });
  });

  describe('loadAllScalesSuccess', () => {
    it('should set scales and scalesLoading to false', () => {
      const mockPayload = [{name:'scale1'}, {name: 'scale2'}];
      const action = sharedSettingsActions.loadAllScalesSuccess({ scales: mockPayload});
      const result: UserSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.scales).toEqual(mockPayload);
    });
  });


  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
