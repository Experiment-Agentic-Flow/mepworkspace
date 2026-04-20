import { Workshop } from '@hcworkspace/fabui/shared/settings';
import * as SettingsActions from './settings.actions';
import { initialState, settingsReducer } from './settings.reducer';

describe('settingsReducer', () => {
  it('should set loading on getWorkshops', () => {
    const action = SettingsActions.getWorkshops({});
    const result = settingsReducer(initialState, action);

    expect(result.loading).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should set workshops on success', () => {
    const workshops: Workshop[] = [{ id: '1', name: 'Fabrication Bay A' }];
    const action = SettingsActions.getWorkshopsSuccess({
      workshops,
    });
    const result = settingsReducer(initialState, action);

    expect(result.workshops).toEqual(workshops);
    expect(result.loading).toBe(false);
  });

  it('should set error on failure', () => {
    const error = { status: 500 };
    const action = SettingsActions.getWorkshopsFailure({ error });
    const result = settingsReducer(initialState, action);

    expect(result.error).toEqual(error);
    expect(result.loading).toBe(false);
  });
});
