import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom } from 'rxjs';
import * as SettingsActions from './settings.actions';
import { SettingsFacade } from './settings.facade';
import { settingsQuery } from './settings.selectors';

describe('SettingsFacade', () => {
  let store: MockStore;
  let facade: SettingsFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SettingsFacade, provideMockStore()],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(SettingsFacade);
  });

  it('should dispatch getSettings', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getSettings();

    expect(dispatchSpy).toHaveBeenCalledWith(SettingsActions.getSettings());
  });

  it('should expose selectors', async () => {
    store.overrideSelector(settingsQuery.getWorkshops, ['Fabrication Bay A']);
    store.overrideSelector(settingsQuery.getLoading, true);
    store.overrideSelector(settingsQuery.getError, null);

    await expect(firstValueFrom(facade.workshops$)).resolves.toEqual(['Fabrication Bay A']);
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(true);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
  });
});
