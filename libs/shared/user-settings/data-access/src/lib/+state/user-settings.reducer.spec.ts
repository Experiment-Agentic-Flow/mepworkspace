
import { KEY_BINDING_ACTION } from '@hcworkspace/data-models/estimate-models';
import { CanvasSettings, PerformanceSettings, SegmentLengths, VerticalLengths, PointTexts, verticalLength, KeyboardShortcuts } from '@hcworkspace/shared/user-settings/model';
import * as UserSettingsActions from '../+state/user-settings.actions';

import { SettingsState, initialState, reducer, defaultPerformanceData } from './user-settings.reducer';

describe('SharedUserSettingsDataAccess Reducer', () => {
  const userData = { 'canvasSettings': { 'verticalLength': verticalLength.elevation, 'adderValue': 5, showSegmentLength: SegmentLengths.showWhenSelected,  showVerticalLength: VerticalLengths.showAlways, showPointText: PointTexts.showAlways, 'showOnCanvas': true, showOutline: true, outlineColor: '#fbad26', strokeWidth: 3, 'polarSettings': { 'polarCountEnabled': true, 'angleInterval': 45 } } };
  const defaultKeybindings: KeyboardShortcuts = <any>{
    [KEY_BINDING_ACTION.pan]: 'p',
    [KEY_BINDING_ACTION.select]: 's',
    [KEY_BINDING_ACTION.count]: 'c',
    [KEY_BINDING_ACTION.length]: 'l',
    [KEY_BINDING_ACTION.polygon]: 'a',
    [KEY_BINDING_ACTION.search]: 'f',
    [KEY_BINDING_ACTION.disconnect]: 'g',
    [KEY_BINDING_ACTION.uncount]: 'shift',
    [KEY_BINDING_ACTION.polar]: 'ctrl',
    [KEY_BINDING_ACTION.undo]: 'esc',
    [KEY_BINDING_ACTION.copy]: 'ctrl+c',
    [KEY_BINDING_ACTION.paste]: '',
    [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0'
  }
  const defaultData: { canvasSettings: CanvasSettings, performanceSettings: PerformanceSettings, keyboardShortcuts: KeyboardShortcuts } = {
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
    performanceSettings: defaultPerformanceData,
    keyboardShortcuts: undefined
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
      const action = UserSettingsActions.LoadUserSettingsSuccess({ payload: mockPayload, defaultKeyboardShortcuts: defaultKeybindings });
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual({ ...mockPayload, keyboardShortcuts: defaultKeybindings });
      expect(result.isUserSettingsLoaded).toBeTruthy();
    });

    it('should call LoadUserSettingsSuccess and assign default values', () => {
      const action = UserSettingsActions.LoadUserSettingsSuccess({ payload: null, defaultKeyboardShortcuts: defaultKeybindings });
      const result: SettingsState = reducer(initialState, action);
      expect(result).toBeDefined();
      expect(result.settings).toEqual({ ...defaultData, keyboardShortcuts: defaultKeybindings });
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
        },
        keyboardShortcuts: defaultKeybindings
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
        },
        keyboardShortcuts: defaultKeybindings
      }
      const action = UserSettingsActions.LoadUserSettingsSuccess({ payload: mockPayload, defaultKeyboardShortcuts: defaultKeybindings});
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
