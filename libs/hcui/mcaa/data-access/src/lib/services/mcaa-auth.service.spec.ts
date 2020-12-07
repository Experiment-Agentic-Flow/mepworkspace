import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { McaaAuthService } from './mcaa-auth.service';
import { McaaDataAccessConfig } from '../config/mcaa-data-access.config';

describe('McaaAuthService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [McaaAuthService, { provide: McaaDataAccessConfig, useFactory: () => ({}) }]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(McaaAuthService);
    expect(subject).toBeDefined();
  });

  describe('search', () => {
    it('should make a request to the mcaa weblem uri with encoded token', () => {
      const config = TestBed.inject(McaaDataAccessConfig);
      config.mcaaWebLemURI = 'https://mcaa/authentication';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(McaaAuthService);

      // Act
      subject
        .isTokenValid('McaaToken')
        .subscribe();

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: `https://mcaa/authentication/members/member/${encodeURIComponent('McaaToken')}`
      });

      expect(mockRequest.request.body).toBeNull();
    });

    it('should return the search results', () => {
      const config = TestBed.inject(McaaDataAccessConfig);
      config.mcaaWebLemURI = 'https://mcaa/authentication';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(McaaAuthService);

      // Act
      let result;
      subject.isTokenValid('McaaToken').subscribe(response => (result = response));

      // Assert
      httpTestingController
        .expectOne({
          method: 'POST',
          url: `https://mcaa/authentication/members/member/${encodeURIComponent('McaaToken')}`
        })
        .flush({ tokenValid: true });

      expect(result).toEqual({ tokenValid: true });
    });
  });
});
