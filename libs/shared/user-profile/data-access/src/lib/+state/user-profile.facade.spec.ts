import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { UserProfileFacade } from './user-profile.facade';
import * as UserProfileActions from './user-profile.actions';
import { UserProfileSelectors } from './user-profile.selectors';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';

describe('UserProfileFacade', () => {
  let facade: UserProfileFacade;
  let store: MockStore;

  const mockUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountName: 'Trimble Inc.',
    accountId: 'account-123',
  };

  const initialState = {
    userProfileState: {
      profile: null,
      error: null,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserProfileFacade, provideMockStore({ initialState })],
    });

    facade = TestBed.inject(UserProfileFacade);
    store = TestBed.inject(Store) as MockStore;
  });

  afterEach(() => {
    store?.resetSelectors();
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  describe('selectors', () => {
    it('should expose profile signal', () => {
      store.overrideSelector(UserProfileSelectors.getProfile, mockUserProfile);
      store.refreshState();

      expect(facade.profile()).toEqual(mockUserProfile);
    });

    it('should expose error signal', () => {
      const errorMessage = 'Failed to load profile';
      store.overrideSelector(UserProfileSelectors.getError, errorMessage);
      store.refreshState();

      expect(facade.error()).toBe(errorMessage);
    });

    it('should update signals when state changes', () => {
      // Initial state
      store.overrideSelector(UserProfileSelectors.getProfile, null);
      store.refreshState();

      expect(facade.profile()).toBeNull();

      // Loaded state
      store.overrideSelector(UserProfileSelectors.getProfile, mockUserProfile);
      store.refreshState();

      expect(facade.profile()).toEqual(mockUserProfile);
    });
  });

  describe('loadUserProfile', () => {
    it('should dispatch loadUserProfile action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.loadUserProfile();

      expect(dispatchSpy).toHaveBeenCalledWith(UserProfileActions.loadUserProfile());
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });
  });
});
