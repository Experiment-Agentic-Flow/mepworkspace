import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as sharedSettingsActions from './user-settings.actions';
import { SharedUserSettingsFacade } from './user-settings.facade';
import { SettingsPartialState } from './user-settings.reducer';

describe('SharedUserSettingsDataAccessFacade', () => {
  let store: MockStore<SettingsPartialState>;

  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [SharedUserSettingsFacade, provideMockStore()],
    });

    store = TestBed.inject(Store) as MockStore<SettingsPartialState>;
    jest.spyOn(store, 'dispatch');
    jest.spyOn(store, 'select');
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedUserSettingsFacade);
    expect(subject).toBeTruthy();
  });

  it('loadUserSettings should dispatch the action LoadUserSettings', () => {
    const action = sharedSettingsActions.LoadUserSettings();
    const subject = TestBed.inject(SharedUserSettingsFacade);
    subject.loadUserSettings();
    expect(store.dispatch).toHaveBeenCalledWith(action);
  });

  it('saveUserSettings should dispatch the action SaveUserSettings', () => {
    const subject = TestBed.inject(SharedUserSettingsFacade);

    subject.saveUserSettings(<any>{ canvasSettings: null });

    expect(store.dispatch).toHaveBeenCalledWith(
      sharedSettingsActions.SaveUserSettings({ payload: { canvasSettings: null } })
    );
  });

  it('updateUserSettings should dispatch the action UpdateUserSettings', () => {
    const subject = TestBed.inject(SharedUserSettingsFacade);

    subject.updateUserSettings('mock-property', null);

    expect(store.dispatch).toHaveBeenCalledWith(
      sharedSettingsActions.UpdateUserSettings({ propertyKey: 'mock-property', propertyValue: null })
    );
  });
});
