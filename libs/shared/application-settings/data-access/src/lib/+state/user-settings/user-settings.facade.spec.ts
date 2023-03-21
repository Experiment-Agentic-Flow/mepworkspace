import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { UserSettingsFacade } from './user-settings.facade';
import * as UserSettingsActions from './user-settings.actions';
import { UserSettingsPartialState, UserSettingsState } from './user-settings.reducer';
import { UserData } from '@hcworkspace/data-models/estimate-models';
import { DiscriminatorIndustry, RegionalSettings, USSettings } from '@hcworkspace/data-models/estimate-models';
import { userSettingsQuery } from './user-settings.selectors';

describe('UserSettingsFacade', () => {
  const initialState: UserSettingsState = {
    userSettings: null,
    isUserSettingsPending: false,
  };

  const settings: UserData = <any>{
    region: 'US',
    industry: 'Mechanical',
    tenant: 'accountID',
    isEditMode: false,
    regionSettings: <USSettings>{},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        UserSettingsFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
  });

  it('userSettings$ should return the user settings provided by selector from store', () => {
    const store: MockStore<UserSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<UserSettingsPartialState>;
    let facade: UserSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === userSettingsQuery.getUserSettings) {
        return of(settings);
      }
      return EMPTY;
    });

    facade = new UserSettingsFacade(store);

    const emits = [];
    facade.userSettings$.subscribe((userSettings) => {
      emits.push(userSettings);
    });

    expect(emits[0]).not.toBeNull();
  });

  it('isUserSettingsPending$ should return the pending value of the settings, provided by selector from store', () => {
    const isWaitingForSettings = false;
    const store: MockStore<UserSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<UserSettingsPartialState>;
    let facade: UserSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === userSettingsQuery.getUserSettingsPending) {
        return of(isWaitingForSettings);
      }
      return EMPTY;
    });

    facade = new UserSettingsFacade(store);

    const emits = [];
    facade.isUserSettingsPending$.subscribe((flag) => {
      emits.push(flag);
    });

    expect(emits[0]).toEqual(isWaitingForSettings);
  });

  it('loadUserSettings() should dispatch a loadUserSettings action', () => {
    const facade = TestBed.inject(UserSettingsFacade);
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch');

    facade.loadUserSettings();
    expect(store.dispatch).toHaveBeenCalledWith(UserSettingsActions.loadUserSettings());
  });
});
