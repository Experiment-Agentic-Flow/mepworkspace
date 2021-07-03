
import * as sharedSettingsActions from '../+state/shared-settings.actions';

import { UserAppSettingsState, initialState, reducer } from './shared-settings.reducer';

describe('SharedSettingsDataAccess Reducer', () => {
  const userData = { 'canvasSettings': { 'verticalLength': 'Elevation', 'adderValue': 5, 'showOnCanvas': true, 'polarSettings': { 'polarCountEnabled': true, 'angleInterval': 45 } }  };
  beforeEach(() => { });

  describe('default', () => {
    it('should return init state', () => {
      const action = {} as any;
      const newState: UserAppSettingsState = reducer(undefined, action);

      expect(newState).toEqual(initialState);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('UserAppSettingsLoaded', () => {
    it('should call UserAppSettingsLoaded', () => {
      const mockPayload = userData;
      const action = sharedSettingsActions.UserAppSettingsLoaded({ payload: mockPayload });
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.userAppSettings).toEqual(mockPayload);
    });
  });

  describe('UserAppSettingsSaved', () => {
    it('should call UserAppSettingsSaved', () => {
      const mockPayload = userData;
      const action = sharedSettingsActions.UserAppSettingsSaved({ payload: mockPayload });
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.userAppSettings).toEqual(mockPayload);
    });
  });
});
