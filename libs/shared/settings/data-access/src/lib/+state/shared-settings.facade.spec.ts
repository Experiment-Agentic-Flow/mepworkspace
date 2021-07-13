import { TestBed } from '@angular/core/testing';
import {Store} from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import * as sharedSettingsActions from './shared-settings.actions';
import { SharedSettingsFacade } from './shared-settings.facade';

describe('SharedSettingsDataAccessFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedSettingsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedSettingsFacade);
    expect(subject).toBeTruthy();
  });

  it('loadUserAppSettings should dispatch the action LoadUserAppSettings', () => {
    const mockStore = TestBed.inject(Store);
    spyOn(mockStore, 'dispatch');
    const action = sharedSettingsActions.LoadUserAppSettings();
    const subject = TestBed.inject(SharedSettingsFacade);
    subject.loadUserAppSettings();
    expect(mockStore.dispatch).toHaveBeenCalledWith(action);
  });

  it('should dispatch a SaveUserAppSettings action', () => {
    const mockStore = TestBed.inject(Store);
    mockStore.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(SharedSettingsFacade);

    subject.saveUserAppSettings({ canvasSettings: null });

    expect(mockStore.dispatch).toHaveBeenCalledWith(sharedSettingsActions.SaveUserAppSettings({ payload:{canvasSettings: null}  }));
  });
});
