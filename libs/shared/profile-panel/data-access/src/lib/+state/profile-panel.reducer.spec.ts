import { reducer as profilePanelReducer, initialState, ProfilePanelState } from './profile-panel.reducer';
import * as ProfilePanelActions from './profile-panel.actions';
import { UserProfile } from '@hcworkspace/shared/profile-panel/model';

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
      const previousState: ProfilePanelState = {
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
      const previousState: ProfilePanelState = {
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
      const previousState: ProfilePanelState = {
        profile: oldProfile,
        error: null,
      };

      const action = ProfilePanelActions.loadUserProfileSuccess({ profile: mockUserProfile });
      const result = profilePanelReducer(previousState, action);

      expect(result.profile).toEqual(mockUserProfile);
    });

    it('should clear any existing errors', () => {
      const previousState: ProfilePanelState = {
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
      const previousState: ProfilePanelState = {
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
      const previousState: ProfilePanelState = {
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
      const previousState: ProfilePanelState = {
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
