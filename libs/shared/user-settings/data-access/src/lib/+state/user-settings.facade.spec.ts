import { TestBed } from '@angular/core/testing';
import {Store} from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import * as sharedSettingsActions from './user-settings.actions';
import { SharedUserSettingsFacade } from './user-settings.facade';

describe('SharedUserSettingsDataAccessFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedUserSettingsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedUserSettingsFacade);
    expect(subject).toBeTruthy();
  });

  it('loadUserAppAndCustomerSettings should dispatch the action LoadUserSettings', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = sharedSettingsActions.LoadUserSettings();
    const subject = TestBed.inject(SharedUserSettingsFacade);
    subject.loadUserSettings();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('should dispatch a SaveUserAppAndCustomerSettings action', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(SharedUserSettingsFacade);

    subject.saveUserSettings({ canvasSettings: null });

    expect(mockStore.dispatch).toHaveBeenCalledWith(sharedSettingsActions.SaveUserSettings({ payload:{canvasSettings: null}  }));
  });
});
