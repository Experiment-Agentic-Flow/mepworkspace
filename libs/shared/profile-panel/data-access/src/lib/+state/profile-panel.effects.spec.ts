import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';
import { ProfilePanelEffects } from './profile-panel.effects';
import * as ProfilePanelActions from './profile-panel.actions';
import { UserProfileService } from '../services/user-profile.service';
import { UserProfile } from '@hcworkspace/shared/profile-panel/model';
import { MockService } from 'ng-mocks';

describe('ProfilePanelEffects', () => {
  let actions$: Observable<any>;
  let effects: ProfilePanelEffects;
  let userProfileService: UserProfileService;

  const mockUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountId: 'account-123',
  };

  const mockAccountName = 'Trimble Inc.';

  beforeEach(() => {
    userProfileService = MockService(UserProfileService, {
      getUserProfile: jest.fn(),
      getAccountName: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        ProfilePanelEffects,
        provideMockActions(() => actions$),
        { provide: UserProfileService, useValue: userProfileService },
      ],
    });

    effects = TestBed.inject(ProfilePanelEffects);
  });

  describe('loadUserProfile$', () => {
    it('should dispatch loadUserProfileSuccess with accountName when both API calls succeed', (done) => {
      (userProfileService.getUserProfile as jest.Mock).mockReturnValue(of(mockUserProfile));
      (userProfileService.getAccountName as jest.Mock).mockReturnValue(of(mockAccountName));
      actions$ = of(ProfilePanelActions.loadUserProfile());

      effects.loadUserProfile$.subscribe((action) => {
        expect(action).toEqual(
          ProfilePanelActions.loadUserProfileSuccess({
            profile: { ...mockUserProfile, accountName: mockAccountName },
          })
        );
        expect(userProfileService.getUserProfile).toHaveBeenCalledTimes(1);
        expect(userProfileService.getAccountName).toHaveBeenCalledWith('account-123');
        done();
      });
    });

    it('should dispatch loadUserProfileSuccess without accountName when getAccountName fails', (done) => {
      (userProfileService.getUserProfile as jest.Mock).mockReturnValue(of(mockUserProfile));
      (userProfileService.getAccountName as jest.Mock).mockReturnValue(
        throwError(() => new Error('Account not found'))
      );
      actions$ = of(ProfilePanelActions.loadUserProfile());

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      effects.loadUserProfile$.subscribe((action) => {
        expect(action).toEqual(ProfilePanelActions.loadUserProfileSuccess({ profile: mockUserProfile }));
        expect(userProfileService.getUserProfile).toHaveBeenCalledTimes(1);
        expect(userProfileService.getAccountName).toHaveBeenCalledWith('account-123');
        expect(consoleSpy).toHaveBeenCalledWith('Failed to fetch account name for user profile');
        consoleSpy.mockRestore();
        done();
      });
    });

    it('should dispatch loadUserProfileFailure when getUserProfile fails', (done) => {
      const errorMessage = 'Failed to load profile';
      const error = new Error(errorMessage);
      (userProfileService.getUserProfile as jest.Mock).mockReturnValue(throwError(() => error));
      actions$ = of(ProfilePanelActions.loadUserProfile());

      effects.loadUserProfile$.subscribe((action) => {
        expect(action).toEqual(ProfilePanelActions.loadUserProfileFailure({ error: errorMessage }));
        expect(userProfileService.getUserProfile).toHaveBeenCalledTimes(1);
        expect(userProfileService.getAccountName).not.toHaveBeenCalled();
        done();
      });
    });

    it('should handle error without message property', (done) => {
      const error = new Error();
      (userProfileService.getUserProfile as jest.Mock).mockReturnValue(throwError(() => error));
      actions$ = of(ProfilePanelActions.loadUserProfile());

      effects.loadUserProfile$.subscribe((action) => {
        expect(action).toEqual(ProfilePanelActions.loadUserProfileFailure({ error: 'Failed to load user profile' }));
        expect(userProfileService.getAccountName).not.toHaveBeenCalled();
        done();
      });
    });
  });
});
