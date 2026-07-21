import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UserProfile } from '@hcworkspace/shared/user-profile/model';
import { MockService } from 'ng-mocks';
import { UserProfileFacade } from '../+state/user-profile.facade';
import { UserProfileApiService } from './user-profile-api.service';

describe('UserProfileApiService', () => {
  let service: UserProfileApiService;
  let mockFacade: UserProfileFacade;

  const mockUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/profile.jpg',
    accountId: '123',
    accountName: 'Test Account',
  };

  beforeEach(() => {
    mockFacade = MockService(UserProfileFacade, {
      profile: signal<UserProfile>(mockUserProfile),
    });

    TestBed.configureTestingModule({
      providers: [UserProfileApiService, { provide: UserProfileFacade, useValue: mockFacade }],
    });

    service = TestBed.inject(UserProfileApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('profile', () => {
    it('should expose profile signal from facade', () => {
      expect(service.profile).toBe(mockFacade.profile);
      expect(service.profile()).toEqual(mockUserProfile);
    });
  });
});
