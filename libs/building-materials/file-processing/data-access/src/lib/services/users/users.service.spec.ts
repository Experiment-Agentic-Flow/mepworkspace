import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { User } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(UsersService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getUsers', () => {
    it('should GET /Users and return the user array', () => {
      const mockUsers: User[] = [
        { userId: 'u1', firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com' },
        { userId: 'u2', firstName: 'Bob', lastName: 'Jones', email: 'bob@example.com' },
      ];
      let result: User[] | undefined;

      service.getUsers().subscribe((users) => (result = users));

      const req = httpController.expectOne(`${baseUri}/Users`);
      expect(req.request.method).toBe('GET');
      req.flush(mockUsers);

      expect(result).toEqual(mockUsers);
    });

    it('should return an empty array when the response is empty', () => {
      let result: User[] | undefined;

      service.getUsers().subscribe((users) => (result = users));

      const req = httpController.expectOne(`${baseUri}/Users`);
      req.flush([]);

      expect(result).toEqual([]);
    });
  });
});
