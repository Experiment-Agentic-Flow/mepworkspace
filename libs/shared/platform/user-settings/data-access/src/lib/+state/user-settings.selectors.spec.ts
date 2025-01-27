import { KEY_BINDING_ACTION, verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SettingsState } from './user-settings.reducer';
import { userSettingsQuery } from './user-settings.selectors';

describe('SharedUserSettingsDataAccess Selectors', () => {
  let storeState: { userSettings: SettingsState };
  let storeStateNotLoaded;

  beforeEach(() => {
    jest.clearAllMocks();
    storeState = {
      userSettings: {
        settings: {
          canvasSettings: {
            verticalLength: verticalLength.adder,
            adderValue: 0,
            showOnCanvas: true,
            polarSettings: {
              polarCountEnabled: false,
              angleInterval: 45,
            },
          },
        },
      } as SettingsState,
    };
    storeStateNotLoaded = {
      userSettings: {
        settings: null,
      },
    };
  });

  it('getIsUserSettingsLoaded should return the "userSettingsLoaded" status', () => {
    const result = userSettingsQuery.getIsUserSettingsLoaded(storeState);
    expect(result).toBeFalsy();
  });

  it('getUserSettings should return the userSettings object', () => {
    const result = userSettingsQuery.getUserSettings(storeState);
    expect(result).not.toBeNull();
  });

  it('getUserSettings should current settings available', () => {
    const currentStoreValue = <any>{
      userSettings: {
        settings: {
          canvasSettings: {
            verticalLength: verticalLength.adder,
            adderValue: 0,
            showOnCanvas: true,
            polarSettings: {
              polarCountEnabled: false,
              angleInterval: 45,
            },
          },
        },
      },
    };
    const result = userSettingsQuery.getUserSettings(currentStoreValue);
    const expected = <any>{
      canvasSettings: {
        verticalLength: verticalLength.adder,
        adderValue: 0,
        showOnCanvas: true,
        polarSettings: {
          polarCountEnabled: false,
          angleInterval: 45,
        },
      },
    };
    expect(result).toEqual(expected);
  });
});
