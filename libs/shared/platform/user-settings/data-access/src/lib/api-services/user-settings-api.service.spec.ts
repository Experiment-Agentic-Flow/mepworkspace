import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as sharedSettingsActions from '../+state/user-settings.actions';
import { UserSettingsApiService } from './user-settings-api.service';

describe('UserSettingsApiService', () => {
  let store: MockStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockStore()],
    });
    store = TestBed.inject(MockStore);

    store.dispatch = jest.fn(() => 'dispatch');
  });

  it('updateUserSettings should dispatch the action UpdateUserSettings', () => {
    const subject = TestBed.inject(UserSettingsApiService);

    subject.updateUserSettings('mock-property', null);

    expect(store.dispatch).toHaveBeenCalledWith(
      sharedSettingsActions.UpdateUserSettings({ propertyPath: 'mock-property', payload: null })
    );
  });
});
