
import { CanvasSettings, PerformanceSettings, SegmentLengths, VerticalLengths, PointTexts, verticalLength } from '@hcworkspace/shared/user-settings/model';
import * as UserSettingsActions from '../+state/user-settings.actions';

import { SettingsState, initialState, reducer, defaultPerformanceData } from './user-settings.reducer';

describe('SharedUserSettingsDataAccess Reducer', () => {
  const userData = { 'canvasSettings': { 'verticalLength': verticalLength.elevation, 'adderValue': 5, showSegmentLength: SegmentLengths.showWhenSelected,  showVerticalLength: VerticalLengths.showAlways, showPointText: PointTexts.showAlways, 'showOnCanvas': true, showOutline: true, outlineColor: '#fbad26', strokeWidth: 3, 'polarSettings': { 'polarCountEnabled': true, 'angleInterval': 45 } } };
  const defaultData: { canvasSettings: CanvasSettings, performanceSettings: PerformanceSettings } = {
    canvasSettings: {
      verticalLength: verticalLength.adder,
      adderValue: 0,
      showOnCanvas: true,
      showSegmentLength: SegmentLengths.showWhenSelected,
      showVerticalLength: VerticalLengths.showAlways,
      showPointText: PointTexts.showAlways,
      polarSettings: {
        polarCountEnabled: false,
        angleInterval: 45,
      },
      showOutline: true,
      outlineColor: '#fbad26',
      strokeWidth: 3
    },
    performanceSettings: defaultPerformanceData
  }
  beforeEach(() => { });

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

  describe('LoadUserSettingsSuccess', () => {
    it('should call LoadUserSettingsSuccess', () => {
      const mockPayload = userData;
      const action = UserSettingsActions.LoadUserSettingsSuccess({ payload: mockPayload });
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual(mockPayload);
      expect(result.isUserSettingsLoaded).toBeTruthy();
    });

    it('should call LoadUserSettingsSuccess and assign default values', () => {
      const action = UserSettingsActions.LoadUserSettingsSuccess({ payload: null });
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual(defaultData);
      expect(result.isUserSettingsLoaded).toBeTruthy();
    });

    it('should call LoadUserSettingsSuccess and assign default value to segment length', () => {
      const mockPayload = {
        canvasSettings: {
          verticalLength:null,
          adderValue: null,
          showOnCanvas: true,
          showSegmentLength: null,
          showVerticalLength: null,
          showPointText: null,
          polarSettings: {
            polarCountEnabled: false,
            angleInterval: 45,
          },
          showOutline: null,
          outlineColor: null,
          strokeWidth: null
        }
      }
      const settings = {
        ...mockPayload,
        canvasSettings: {
          ...mockPayload.canvasSettings,
          verticalLength: defaultData.canvasSettings.verticalLength,
          showSegmentLength: defaultData.canvasSettings.showSegmentLength,
          showVerticalLength: defaultData.canvasSettings.showVerticalLength,
          showPointText: defaultData.canvasSettings.showPointText,
          adderValue:  defaultData.canvasSettings.adderValue,
          showOutline: defaultData.canvasSettings.showOutline,
          outlineColor: defaultData.canvasSettings.outlineColor,
          strokeWidth: defaultData.canvasSettings.strokeWidth
        }
      }
      const action = UserSettingsActions.LoadUserSettingsSuccess({ payload: mockPayload });
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual(settings);
    });
  });

  describe('LoadUserSettingsFailure', () => {
    it('should call LoadUserSettingsFailure', () => {
      const action = UserSettingsActions.LoadUserSettingsFailure(<any>{});
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual(defaultData);
      expect(result.isUserSettingsLoaded).toBeTruthy();
    });
  });

});
