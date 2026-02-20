import { ProfilePanelSelectors } from './user-profile.selectors';
import { UserProfileState } from './user-profile.reducer';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';

describe('ProfilePanel Selectors', () => {
  const mockUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountName: 'Trimble Inc.',
    accountId: ''
  };

  describe('getProfile', () => {
    it('should select profile from state', () => {
      const state: UserProfileState = {
        profile: mockUserProfile,
        error: null,
      };

      const result = ProfilePanelSelectors.getProfile.projector(state);
      expect(result).toEqual(mockUserProfile);
    });

    it('should return null when profile is not loaded', () => {
      const state: UserProfileState = {
        profile: null,
        error: null,
      };

      const result = ProfilePanelSelectors.getProfile.projector(state);
      expect(result).toBeNull();
    });
  });

  describe('getError', () => {
    it('should select error message', () => {
      const errorMessage = 'Failed to load profile';
      const state: UserProfileState = {
        profile: null,
        error: errorMessage,
      };

      const result = ProfilePanelSelectors.getError.projector(state);
      expect(result).toBe(errorMessage);
    });

    it('should return null when no error', () => {
      const state: UserProfileState = {
        profile: mockUserProfile,
        error: null,
      };

      const result = ProfilePanelSelectors.getError.projector(state);
      expect(result).toBeNull();
    });
  });

  describe('selector composition', () => {
    it('should handle state with all values present', () => {
      const errorMessage = 'Some error';
      const state: UserProfileState = {
        profile: mockUserProfile,
        error: errorMessage,
      };

      expect(ProfilePanelSelectors.getProfile.projector(state)).toEqual(mockUserProfile);
      expect(ProfilePanelSelectors.getError.projector(state)).toBe(errorMessage);
    });

    it('should handle initial state', () => {
      const initialState: UserProfileState = {
        profile: null,
        error: null,
      };

      expect(ProfilePanelSelectors.getProfile.projector(initialState)).toBeNull();
      expect(ProfilePanelSelectors.getError.projector(initialState)).toBeNull();
    });
  });
});
