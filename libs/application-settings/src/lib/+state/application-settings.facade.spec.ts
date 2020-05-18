import { ApplicationSettingsFacade } from './application-settings.facade';
import { ApplicationSettingsState, ApplicationSettingsPartialState } from './application-settings.reducer';
import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';

describe('ApplicationSettingsFacade', () => {
  const initialState: ApplicationSettingsState = {};

  let store: MockStore<ApplicationSettingsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ApplicationSettingsFacade,
        provideMockStore({
          initialState
        })
      ]
    });

    store = TestBed.get(Store);
  });
});
