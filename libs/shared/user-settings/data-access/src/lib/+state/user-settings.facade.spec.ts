import { TestBed } from '@angular/core/testing';
import { CanvasRenderSettings } from '@hcworkspace/shared-estimating-canvas-user-settings-model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as sharedSettingsActions from './user-settings.actions';
import { SharedUserSettingsFacade } from './user-settings.facade';
import { SettingsPartialState } from './user-settings.reducer';
import { userSettingsQuery } from './user-settings.selectors';

describe('SharedUserSettingsDataAccessFacade', () => {
  let store: MockStore<SettingsPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedUserSettingsFacade, provideMockStore()],
    });

    store = TestBed.inject(Store) as MockStore<SettingsPartialState>;
    spyOn(store, 'dispatch');
    spyOn(store, 'select');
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

    subject.saveUserSettings({ canvasSettings: null });

    expect(store.dispatch).toHaveBeenCalledWith(
      sharedSettingsActions.SaveUserSettings({ payload: { canvasSettings: null } })
    );
  });

  it('renderSettings$ should return selected from store', (done) => {
    const renderSettings: CanvasRenderSettings = {
      cacheDuration: 123,
      isKeepCaching: false,
      isSkip: false,
      useCaching: true,
    };

    (store.select as jasmine.Spy).and.callFake((selector) => {
      if (selector === userSettingsQuery.getRenderSettings) {
        return of(renderSettings);
      }
      return EMPTY;
    });
    const subject = TestBed.inject(SharedUserSettingsFacade);

    subject.renderSettings$.subscribe((data) => {
      expect(data).toEqual(renderSettings);
      done();
    });
  });
});
