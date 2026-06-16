import { Workshop } from '@hcworkspace/fabui/shared/settings/models';
import { SettingsState } from './settings.reducer';
import { settingsQuery } from './settings.selectors';

describe('settingsQuery', () => {
  const workshops: Workshop[] = [{ id: '1', name: 'Fabrication Bay A' }];
  const state: SettingsState = {
    workshops,
    loading: true,
    error: { status: 500 },
  };

  it('should select workshops', () => {
    const result = settingsQuery.getWorkshops.projector(state);
    expect(result).toEqual(state.workshops);
  });

  it('should select loading', () => {
    const result = settingsQuery.getLoading.projector(state);
    expect(result).toBe(true);
  });

  it('should select error', () => {
    const result = settingsQuery.getError.projector(state);
    expect(result).toEqual(state.error);
  });

  it('should fallback workshops when state is undefined', () => {
    const result = settingsQuery.getWorkshops.projector(undefined as unknown as SettingsState);
    expect(result).toEqual([]);
  });

  it('should fallback loading when state is undefined', () => {
    const result = settingsQuery.getLoading.projector(undefined as unknown as SettingsState);
    expect(result).toBe(false);
  });

  it('should fallback error when state is undefined', () => {
    const result = settingsQuery.getError.projector(undefined as unknown as SettingsState);
    expect(result).toBeNull();
  });
});
