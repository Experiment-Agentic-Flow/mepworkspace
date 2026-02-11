import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserProfileService } from './user-profile.service';
import { UserProfile, UserProfileApiResponse } from 'profile-panel-model';
import { PROFILE_API_URL } from '../tokens/profile-api.tokens';

describe('UserProfileService', () => {
  let service: UserProfileService;
  let httpMock: HttpTestingController;

  const mockApiResponse: UserProfileApiResponse = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    picture: 'https://example.com/picture.jpg',
  };

  const expectedUserProfile: UserProfile = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    profilePictureUrl: 'https://example.com/picture.jpg',
    accountName: 'Trimble Inc.',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        UserProfileService,
        { provide: PROFILE_API_URL, useValue: 'https://test-api.trimble.com' }
      ],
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
    it('should fetch and map user profile successfully', (done) => {
      service.getUserProfile().subscribe({
        next: (profile) => {
          expect(profile).toEqual(expectedUserProfile);
          done();
        },
        error: done.fail,
      });

      const req = httpMock.expectOne('https://api.test.com/profiles/users/me');
      expect(req.request.method).toBe('GET');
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

      const req = httpMock.expectOne('https://api.test.com/profiles/users/me');
      req.flush(responseWithoutPicture);
    });

    it('should handle HTTP errors', (done) => {
      const errorMessage = 'Failed to fetch user profile';

      service.getUserProfile().subscribe({
        next: () => done.fail('should have failed'),
        error: (error) => {
          expect(error.status).toBe(500);
          done();
        },
      });

      const req = httpMock.expectOne('https://api.test.com/profiles/users/me');
      req.flush(errorMessage, { status: 500, statusText: 'Server Error' });
    });
  });
});
