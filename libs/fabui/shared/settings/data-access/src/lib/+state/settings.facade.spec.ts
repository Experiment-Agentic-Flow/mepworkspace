import { TestBed } from '@angular/core/testing';
import { Workshop } from '@hcworkspace/fabui/shared/settings';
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

  it('should dispatch getWorkshops', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getWorkshops('settings.workshop-list');

    expect(dispatchSpy).toHaveBeenCalledWith(
      SettingsActions.getWorkshops({ apiMessagesContext: 'settings.workshop-list' })
    );
  });

  it('should dispatch getWorkshops without context when not provided', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    facade.getWorkshops();

    expect(dispatchSpy).toHaveBeenCalledWith(SettingsActions.getWorkshops({}));
  });

  it('should expose selectors', async () => {
    const workshops: Workshop[] = [{ id: '1', name: 'Fabrication Bay A' }];
    store.overrideSelector(settingsQuery.getWorkshops, workshops);
    store.overrideSelector(settingsQuery.getLoading, true);
    store.overrideSelector(settingsQuery.getError, null);

    await expect(firstValueFrom(facade.workshops$)).resolves.toEqual(workshops);
    await expect(firstValueFrom(facade.loading$)).resolves.toBe(true);
    await expect(firstValueFrom(facade.error$)).resolves.toBeNull();
  });
});
