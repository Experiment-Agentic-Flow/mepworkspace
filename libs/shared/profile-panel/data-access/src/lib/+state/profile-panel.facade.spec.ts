import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ProfileFacade } from './profile-panel.facade';
import * as ProfilePanelActions from './profile-panel.actions';
import { ProfilePanelSelectors } from './profile-panel.selectors';
import { UserProfile } from 'profile-panel-model';

describe('ProfileFacade', () => {
  let facade: ProfileFacade;
  let store: MockStore;

  const mockUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountName: 'Trimble Inc.',
  };

  const initialState = {
    profilePanel: {
      profile: null,
      error: null,
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProfileFacade,
        provideMockStore({ initialState }),
      ],
    });

    facade = TestBed.inject(ProfileFacade);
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
      store.overrideSelector(ProfilePanelSelectors.selectProfile, mockUserProfile);
      store.refreshState();
      
      expect(facade.profile()).toEqual(mockUserProfile);
    });

    it('should expose error signal', () => {
      const errorMessage = 'Failed to load profile';
      store.overrideSelector(ProfilePanelSelectors.selectError, errorMessage);
      store.refreshState();
      
      expect(facade.error()).toBe(errorMessage);
    });

    it('should update signals when state changes', () => {
      // Initial state
      store.overrideSelector(ProfilePanelSelectors.selectProfile, null);
      store.refreshState();
      
      expect(facade.profile()).toBeNull();
     
      // Loaded state
      store.overrideSelector(ProfilePanelSelectors.selectProfile, mockUserProfile);
      store.refreshState();
      
      expect(facade.profile()).toEqual(mockUserProfile);
    });
  });

  describe('loadUserProfile', () => {
    it('should dispatch loadUserProfile action', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      
      facade.loadUserProfile();
      
      expect(dispatchSpy).toHaveBeenCalledWith(ProfilePanelActions.loadUserProfile());
      expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });
  });
});
