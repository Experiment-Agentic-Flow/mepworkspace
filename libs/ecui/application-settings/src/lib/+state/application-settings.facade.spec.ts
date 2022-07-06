import { ApplicationSettingsFacade } from './application-settings.facade';
import { ApplicationSettingsState, ApplicationSettingsPartialState } from './application-settings.reducer';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import {
  LoadUserAppSettings,
  SaveUserAppSettings,
} from './application-settings.actions';
import { UserData } from '../models/company-settings.model';
import { of } from 'rxjs';

describe('ApplicationSettings Facade', () => {
  const initialState: ApplicationSettingsState = {
    isCompanySettingsPending: false,
    selectedCustomerId: null,
    userAppDataLoaded: false,
    userAppSettings: <UserData>{ value: null }
  };

  let store: Store<ApplicationSettingsPartialState>;
  let facade: ApplicationSettingsFacade;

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

    store = TestBed.inject(Store);
  });

  it('loadUserAppSettings should dispatch a LoadUserAppSettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.loadUserAppSettings();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LoadUserAppSettings));
  });

  it('saveUserAppSettings should dispatch a SaveUserAppSettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.saveUserAppSettings(<any>{});

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(SaveUserAppSettings));
  });
});

// TODO: Finish
export class ApplicationSettingsFacadeStub {
  static facadeStub = <any>{
      get userAppData$() {
          return of({value: {estimateTakeoffItemsPickWindow: undefined, settings: {}}});
      },
      saveUserAppSettings: () => { }
  };

  static provide() {
      return { provide: ApplicationSettingsFacade, useFactory: () => ApplicationSettingsFacadeStub.facadeStub };
  }
}