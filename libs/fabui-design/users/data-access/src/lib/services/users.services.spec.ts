import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { UsersDataAccessConfig } from '../config/users.config';
import { User } from '../+state/users.models';
import { UsersService } from './users.services';

describe('UsersService', () => {
  let service: UsersService;
  let httpMock: HttpTestingController;
  const apiUrl = 'https://example.test';
  let config: UsersDataAccessConfig;

  beforeEach(() => {
    config = new UsersDataAccessConfig();
    config.apiUrl = apiUrl;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: UsersDataAccessConfig, useValue: config }],
    });

    service = TestBed.inject(UsersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('calls the users endpoint with the configured base url', () => {
    const expected: User[] = [{ id: '1', name: 'Jane Doe', email: 'jane@example.com' }];

    service.getUsers().subscribe((result) => {
      expect(result).toEqual(expected);
    });

    const request = httpMock.expectOne(`${apiUrl}/users`);
    expect(request.request.method).toBe('GET');
    request.flush(expected);
  });
});
