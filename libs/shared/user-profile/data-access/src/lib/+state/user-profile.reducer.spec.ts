import { reducer as profilePanelReducer, initialState, UserProfileState } from './user-profile.reducer';
import * as ProfilePanelActions from './user-profile.actions';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';

describe('ProfilePanel Reducer', () => {
  const mockUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountName: 'Trimble Inc.',
    accountId: ''
  };

  describe('unknown action', () => {
    it('should return the default state', () => {
      const action = { type: 'Unknown' };
      const result = profilePanelReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

  describe('loadUserProfile action', () => {
    it('should clear error', () => {
      const previousState: UserProfileState = {
        profile: null,
        error: 'Previous error',
      };

      const action = ProfilePanelActions.loadUserProfile();
      const result = profilePanelReducer(previousState, action);

      expect(result).toEqual({
        profile: null,
        error: null,
      });
    });
  });

  describe('loadUserProfileSuccess action', () => {
    it('should set profile', () => {
      const previousState: UserProfileState = {
        profile: null,
        error: null,
      };

      const action = ProfilePanelActions.loadUserProfileSuccess({ profile: mockUserProfile });
      const result = profilePanelReducer(previousState, action);

      expect(result).toEqual({
        profile: mockUserProfile,
        error: null,
      });
    });

    it('should replace existing profile with new profile', () => {
      const oldProfile: UserProfile = { ...mockUserProfile, firstName: 'Jane' };
      const previousState: UserProfileState = {
        profile: oldProfile,
        error: null,
      };

      const action = ProfilePanelActions.loadUserProfileSuccess({ profile: mockUserProfile });
      const result = profilePanelReducer(previousState, action);

      expect(result.profile).toEqual(mockUserProfile);
    });

    it('should clear any existing errors', () => {
      const previousState: UserProfileState = {
        profile: null,
        error: 'Some error',
      };

      const action = ProfilePanelActions.loadUserProfileSuccess({ profile: mockUserProfile });
      const result = profilePanelReducer(previousState, action);

      expect(result.error).toBeNull();
    });
  });

  describe('loadUserProfileFailure action', () => {
    it('should set error', () => {
      const errorMessage = 'Failed to load profile';
      const previousState: UserProfileState = {
        profile: null,
        error: null,
      };

      const action = ProfilePanelActions.loadUserProfileFailure({ error: errorMessage });
      const result = profilePanelReducer(previousState, action);

      expect(result).toEqual({
        profile: null,
        error: errorMessage,
      });
    });

    it('should replace previous error with new error', () => {
      const previousState: UserProfileState = {
        profile: null,
        error: 'Old error',
      };

      const action = ProfilePanelActions.loadUserProfileFailure({ error: 'New error' });
      const result = profilePanelReducer(previousState, action);

      expect(result.error).toBe('New error');
    });
  });

  describe('state immutability', () => {
    it('should not mutate previous state', () => {
      const previousState: UserProfileState = {
        profile: mockUserProfile,
        error: null,
      };
      const stateCopy = { ...previousState };

      const action = ProfilePanelActions.loadUserProfile();
      profilePanelReducer(previousState, action);

      expect(previousState).toEqual(stateCopy);
    });
  });
});
