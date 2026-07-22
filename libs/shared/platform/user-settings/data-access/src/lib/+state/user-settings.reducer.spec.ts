import * as UserSettingsActions from '../+state/user-settings.actions';

import { SettingsState, initialState, reducer } from './user-settings.reducer';

describe('SharedUserSettingsDataAccess Reducer', () => {
  const userData = {
    canvasSettings: {
      verticalLength: 3,
      adderValue: 5,
    },
  };

  describe('default', () => {
    it('should return init state', () => {
      const action = {} as any;
      const newState: SettingsState = reducer(undefined, action);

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

  describe('SaveUserSettingsSuccess', () => {
    it('should call SaveUserSettingsSuccess', () => {
      const mockPayload = userData;
      const action = UserSettingsActions.SaveUserSettingsSuccess({ payload: mockPayload });
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual(mockPayload);
    });
  });

  describe('LoadUserSettings', () => {
    it('should reset the loaded state while a new request is in progress', () => {
      const loadedState: SettingsState = {
        settings: userData,
        isUserSettingsLoaded: true,
      };

      const result = reducer(loadedState, UserSettingsActions.LoadUserSettings());

      expect(result.settings).toEqual(userData);
      expect(result.isUserSettingsLoaded).toBe(false);
    });
  });

  describe('LoadUserSettingsSuccess', () => {
    it('should call LoadUserSettingsSuccess', () => {
      const mockPayload = userData;
      const action = UserSettingsActions.LoadUserSettingsSuccess({
        payload: mockPayload,
      });
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual({ ...mockPayload });
      expect(result.isUserSettingsLoaded).toBeTruthy();
    });
  });

  describe('LoadUserSettingsFailure', () => {
    it('should call LoadUserSettingsFailure', () => {
      const action = UserSettingsActions.LoadUserSettingsFailure(<any>{});
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual(null);
      expect(result.isUserSettingsLoaded).toBeTruthy();
    });
  });

  describe('UpdateUserSettingsSuccess', () => {
    it('should call UpdateUserSettingsSuccess', () => {
      const mockPayload = userData;
      const action = UserSettingsActions.UpdateUserSettingsSuccess({
        payload: mockPayload,
      });
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual({ ...mockPayload });
    });
  });
});
