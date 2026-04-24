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

  it('should append workshop on createWorkshopSuccess', () => {
    const workshop: Workshop = { id: '2', name: 'Fabrication Bay B' };
    const state = {
      ...initialState,
      workshops: [{ id: '1', name: 'Fabrication Bay A' }],
    };

    const action = SettingsActions.createWorkshopSuccess({ workshop });
    const result = settingsReducer(state, action);

    expect(result.workshops).toEqual([
      { id: '1', name: 'Fabrication Bay A' },
      { id: '2', name: 'Fabrication Bay B' },
    ]);
    expect(result.loading).toBe(false);
    expect(result.error).toBeNull();
  });

  it('should replace existing workshop on updateWorkshopSuccess', () => {
    const state = {
      ...initialState,
      workshops: [
        { id: '1', name: 'Fabrication Bay A' },
        { id: '2', name: 'Fabrication Bay B' },
      ],
    };

    const action = SettingsActions.updateWorkshopSuccess({
      workshop: { id: '2', name: 'Fabrication Bay B Updated' },
    });
    const result = settingsReducer(state, action);

    expect(result.workshops).toEqual([
      { id: '1', name: 'Fabrication Bay A' },
      { id: '2', name: 'Fabrication Bay B Updated' },
    ]);
    expect(result.loading).toBe(false);
    expect(result.error).toBeNull();
  });

  it('should append workshop when updateWorkshopSuccess does not find existing item', () => {
    const state = {
      ...initialState,
      workshops: [{ id: '1', name: 'Fabrication Bay A' }],
    };

    const action = SettingsActions.updateWorkshopSuccess({
      workshop: { id: '2', name: 'Fabrication Bay B' },
    });
    const result = settingsReducer(state, action);

    expect(result.workshops).toEqual([
      { id: '1', name: 'Fabrication Bay A' },
      { id: '2', name: 'Fabrication Bay B' },
    ]);
    expect(result.loading).toBe(false);
    expect(result.error).toBeNull();
  });

  it('should remove workshop on deleteWorkshopSuccess', () => {
    const state = {
      ...initialState,
      workshops: [
        { id: '1', name: 'Fabrication Bay A' },
        { id: '2', name: 'Fabrication Bay B' },
      ],
    };

    const action = SettingsActions.deleteWorkshopSuccess({ id: '1' });
    const result = settingsReducer(state, action);

    expect(result.workshops).toEqual([{ id: '2', name: 'Fabrication Bay B' }]);
    expect(result.loading).toBe(false);
    expect(result.error).toBeNull();
  });

  it('should set loading and clear error on createWorkshop', () => {
    const state = { ...initialState, error: { status: 500 } };
    const action = SettingsActions.createWorkshop({ workshop: { name: 'Fabrication Bay A' } });
    const result = settingsReducer(state, action);

    expect(result.loading).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should set loading and clear error on updateWorkshop', () => {
    const state = { ...initialState, error: { status: 500 } };
    const action = SettingsActions.updateWorkshop({ id: '1', workshop: { name: 'Fabrication Bay A' } });
    const result = settingsReducer(state, action);

    expect(result.loading).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should set loading and clear error on patchWorkshopName', () => {
    const state = { ...initialState, error: { status: 500 } };
    const action = SettingsActions.patchWorkshopName({ id: '1', name: 'Fabrication Bay A' });
    const result = settingsReducer(state, action);

    expect(result.loading).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should set loading and clear error on deleteWorkshop', () => {
    const state = { ...initialState, error: { status: 500 } };
    const action = SettingsActions.deleteWorkshop({ id: '1' });
    const result = settingsReducer(state, action);

    expect(result.loading).toBe(true);
    expect(result.error).toBeNull();
  });

  it('should set error on createWorkshopFailure', () => {
    const error = { status: 500 };
    const action = SettingsActions.createWorkshopFailure({ error, isConflict: false });
    const result = settingsReducer({ ...initialState, loading: true }, action);

    expect(result.loading).toBe(false);
    expect(result.error).toEqual(error);
  });

  it('should set error on updateWorkshopFailure', () => {
    const error = { status: 500 };
    const action = SettingsActions.updateWorkshopFailure({ error, isConflict: false });
    const result = settingsReducer({ ...initialState, loading: true }, action);

    expect(result.loading).toBe(false);
    expect(result.error).toEqual(error);
  });

  it('should update workshop on patchWorkshopNameSuccess', () => {
    const state = {
      ...initialState,
      workshops: [{ id: '1', name: 'Fabrication Bay A' }],
      loading: true,
    };

    const action = SettingsActions.patchWorkshopNameSuccess({
      workshop: { id: '1', name: 'Fabrication Bay A Updated' },
    });
    const result = settingsReducer(state, action);

    expect(result.workshops).toEqual([{ id: '1', name: 'Fabrication Bay A Updated' }]);
    expect(result.loading).toBe(false);
    expect(result.error).toBeNull();
  });

  it('should set error on patchWorkshopNameFailure', () => {
    const error = { status: 500 };
    const action = SettingsActions.patchWorkshopNameFailure({ error, isConflict: false });
    const result = settingsReducer({ ...initialState, loading: true }, action);

    expect(result.loading).toBe(false);
    expect(result.error).toEqual(error);
  });

  it('should set error on deleteWorkshopFailure', () => {
    const error = { status: 500 };
    const action = SettingsActions.deleteWorkshopFailure({ error });
    const result = settingsReducer({ ...initialState, loading: true }, action);

    expect(result.loading).toBe(false);
    expect(result.error).toEqual(error);
  });
});
