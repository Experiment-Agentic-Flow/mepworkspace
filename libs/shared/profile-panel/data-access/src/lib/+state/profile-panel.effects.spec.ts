import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';
import { ProfilePanelEffects } from './profile-panel.effects';
import * as ProfilePanelActions from './profile-panel.actions';
import { UserProfileService } from '../services/user-profile.service';
import { UserProfile } from 'profile-panel-model';

describe('ProfilePanelEffects', () => {
  let actions$: Observable<any>;
  let effects: ProfilePanelEffects;
  let userProfileService: jest.Mocked<UserProfileService>;

  const mockUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountName: 'Trimble Inc.',
  };

  beforeEach(() => {
    const userProfileServiceMock = {
      getUserProfile: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ProfilePanelEffects,
        provideMockActions(() => actions$),
        { provide: UserProfileService, useValue: userProfileServiceMock },
      ],
    });

    effects = TestBed.inject(ProfilePanelEffects);
    userProfileService = TestBed.inject(UserProfileService) as jest.Mocked<UserProfileService>;
  });

  describe('loadUserProfile$', () => {
    it('should dispatch loadUserProfileSuccess on successful load', (done) => {
      userProfileService.getUserProfile.mockReturnValue(of(mockUserProfile));
      actions$ = of(ProfilePanelActions.loadUserProfile());

      effects.loadUserProfile$.subscribe((action) => {
        expect(action).toEqual(ProfilePanelActions.loadUserProfileSuccess({ profile: mockUserProfile }));
        expect(userProfileService.getUserProfile).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should dispatch loadUserProfileFailure on error', (done) => {
      const errorMessage = 'Failed to load profile';
      const error = new Error(errorMessage);
      userProfileService.getUserProfile.mockReturnValue(throwError(() => error));
      actions$ = of(ProfilePanelActions.loadUserProfile());

      effects.loadUserProfile$.subscribe((action) => {
        expect(action).toEqual(ProfilePanelActions.loadUserProfileFailure({ error: errorMessage }));
        expect(userProfileService.getUserProfile).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should handle error without message property', (done) => {
      const error = new Error();
      userProfileService.getUserProfile.mockReturnValue(throwError(() => error));
      actions$ = of(ProfilePanelActions.loadUserProfile());

      effects.loadUserProfile$.subscribe((action) => {
        expect(action).toEqual(ProfilePanelActions.loadUserProfileFailure({ error: 'Failed to load user profile' }));
        done();
      });
    });
  });
});
