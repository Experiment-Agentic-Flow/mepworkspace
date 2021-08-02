
import { CanvasSettings } from '@hcworkspace/data-models/estimate-models';
import * as sharedSettingsActions from '../+state/shared-settings.actions';

import { UserAppSettingsState, initialState, reducer } from './shared-settings.reducer';

describe('SharedSettingsDataAccess Reducer', () => {
  const userData = { 'canvasSettings': { 'verticalLength': 'Elevation', 'adderValue': 5, 'showOnCanvas': true, 'polarSettings': { 'polarCountEnabled': true, 'angleInterval': 45 } } };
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

    it('should call UserAppSettingsLoaded and assign default data', () => {
      const defaultData: { canvasSettings: CanvasSettings } = {
        canvasSettings: {
          verticalLength: '',
          adderValue: 0,
          showOnCanvas: true,
          polarSettings: {
            polarCountEnabled: false,
            angleInterval: 45,
          }
        }
      }
      const action = sharedSettingsActions.UserAppSettingsLoaded({ payload: null });
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.userAppSettings).toEqual(defaultData);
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

  // selected symbol points
  describe('LoadSelectedSymbolPoints', () => {
    it('should set loadedSelectedSymbolPoints to be false by default', () => {
      const action = sharedSettingsActions.LoadSelectedSymbolPointIds();
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedSelectedSymbolPointIds).toEqual(false);
    });
    
  }); 

  describe('LoadSelectedSymbolPointIdsSuccess', () => {
    it('should set LoadSelectedSymbolPointIdsSuccess and loadedSelectedSymbolPoints to true', () => {
      const mockPayload = ['1','2'];
      const action = sharedSettingsActions.LoadSelectedSymbolPointIdsSuccess({payload: mockPayload});
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.selectedSymbolPointIds).toEqual(mockPayload);
    });
  });

  describe('LoadSelectedSymbolPointsFailure', () => {
    it('should set loadedSelectedSymbolPoints to false', () => {
      const action = sharedSettingsActions.LoadSelectedSymbolPointIdsFailure();
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedSelectedSymbolPointIds).toEqual(false);
    });
  });


  describe('LoadUpdatedSymbolPointIds', () => {
    it('should set LoadUpdatedSymbolPointIds to false', () => {
      const symbolPoints = ['1', '2'];
      const action = sharedSettingsActions.LoadUpdatedSymbolPointIds({payload: symbolPoints});
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedupdatedSymbolPointIds).toEqual(false);
    });
  }); 

  describe('LoadUpdatedSymbolPointIdsSuccess', () => {
    it('should update symbolPoints and loadedsymbolPoints to true', () => {
      const mockPayload = ['1','2'];
      const action = sharedSettingsActions.LoadUpdatedSymbolPointIdsSuccess({payload: mockPayload});
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.selectedSymbolPointIds).toEqual(mockPayload);
      expect(result.loadedupdatedSymbolPointIds).toBeTruthy();
    });
  });

  describe('LoadUpdatedSymbolPointIdsFailure', () => {
    it('should set loadedupdatedSymbolPointIds to false', () => {
      const action = sharedSettingsActions.LoadUpdatedSymbolPointIdsFailure();
      const result: UserAppSettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.loadedupdatedSymbolPointIds).toEqual(false);
    });
  });
});
