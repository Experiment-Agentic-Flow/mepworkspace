import * as SettingsActions from './settings.actions';
import { initialState, settingsReducer } from './settings.reducer';

describe('settingsReducer', () => {
  it('should set loading on getSettings', () => {
    const action = SettingsActions.getSettings();
    const result = settingsReducer(initialState, action);

    expect(result.loading).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should set workshops on success', () => {
    const workshops = ['Fabrication Bay A'];
    const action = SettingsActions.getSettingsSuccess({
      workshops,
      response: { workshops },
    });
    const result = settingsReducer(initialState, action);

    expect(result.workshops).toEqual(workshops);
    expect(result.loading).toBe(false);
  });

  it('should set error on failure', () => {
    const error = { status: 500 };
    const action = SettingsActions.getSettingsFailure({ error });
    const result = settingsReducer(initialState, action);

    expect(result.error).toEqual(error);
    expect(result.loading).toBe(false);
  });
});
