import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserProfileService } from './user-profile.service';
import { UserProfile, UserProfileApiResponse } from '@hcworkspace/shared/profile-panel/model';
import { PROFILE_API_URL } from '../tokens/profile-api.tokens';

describe('UserProfileService', () => {
  let service: UserProfileService;
  let httpMock: HttpTestingController;

  const mockApiResponse: UserProfileApiResponse = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    picture: 'https://example.com/picture.jpg',
    _relation: {
      accountId: 'account-123',
    },
  };

  const expectedUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountId: 'account-123',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserProfileService, { provide: PROFILE_API_URL, useValue: 'https://test-api.trimble.com' }],
    });

    service = TestBed.inject(UserProfileService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getUserProfile', () => {
    it('should fetch and map user profile successfully with query parameters', (done) => {
      service.getUserProfile().subscribe({
        next: (profile) => {
          expect(profile).toEqual(expectedUserProfile);
          done();
        },
        error: done.fail,
      });

      const req = httpMock.expectOne((request) => {
        return (
          request.url === 'https://test-api.trimble.com/users/me' && request.params.get('pictureSize') === 'thumbnail'
        );
      });
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('pictureSize')).toBe('thumbnail');
      req.flush(mockApiResponse);
    });

    it('should map profile with null picture when picture is not provided', (done) => {
      const responseWithoutPicture = { ...mockApiResponse, picture: undefined };
      const expectedProfile = { ...expectedUserProfile, profilePictureUrl: null };

      service.getUserProfile().subscribe({
        next: (profile) => {
          expect(profile.profilePictureUrl).toBeNull();
          expect(profile).toEqual(expectedProfile);
          done();
        },
        error: done.fail,
      });

      const req = httpMock.expectOne((request) => request.url === 'https://test-api.trimble.com/users/me');
      req.flush(responseWithoutPicture);
    });

    it('should handle HTTP errors and log to console', (done) => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const errorMessage = 'Failed to fetch user profile';

      service.getUserProfile().subscribe({
        next: () => done.fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(500);
          expect(consoleSpy).toHaveBeenCalledWith('Failed to fetch user profile:', expect.any(Object));
          consoleSpy.mockRestore();
          done();
        },
      });

      const req = httpMock.expectOne((request) => request.url === 'https://test-api.trimble.com/users/me');
      req.flush(errorMessage, { status: 500, statusText: 'Server Error' });
    });
  });

  describe('getAccountName', () => {
    it('should fetch account name successfully', (done) => {
      const accountId = 'account-123';
      const mockAccountResponse = { name: 'Trimble Inc.' };

      service.getAccountName(accountId).subscribe({
        next: (accountName) => {
          expect(accountName).toBe('Trimble Inc.');
          done();
        },
        error: done.fail,
      });

      const req = httpMock.expectOne(`https://test-api.trimble.com/accounts/${accountId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockAccountResponse);
    });

    it('should handle HTTP errors and log to console', (done) => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const accountId = 'invalid-account';

      service.getAccountName(accountId).subscribe({
        next: () => done.fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(404);
          expect(consoleSpy).toHaveBeenCalledWith('Failed to fetch account name:', expect.any(Object));
          consoleSpy.mockRestore();
          done();
        },
      });

      const req = httpMock.expectOne(`https://test-api.trimble.com/accounts/${accountId}`);
      req.flush('Account not found', { status: 404, statusText: 'Not Found' });
    });
  });
});
