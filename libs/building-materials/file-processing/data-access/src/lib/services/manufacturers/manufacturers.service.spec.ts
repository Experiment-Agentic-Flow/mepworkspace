import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ManufacturerResponse } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { ManufacturersService } from './manufacturers.service';

describe('ManufacturersService', () => {
  let service: ManufacturersService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(ManufacturersService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getManufacturers', () => {
    const mockResponse: ManufacturerResponse = {
      items: [{ id: '1', name: 'Acme' }],
      itemCount: 1,
      pageNumber: 1,
      pageSize: 100,
      totalItems: 1,
      totalPages: 1,
    };

    it('should GET from /Manufacturers with the provided searchText', () => {
      let result: ManufacturerResponse | undefined;

      service.getManufacturers('acme').subscribe((res) => (result = res));

      const req = httpController.expectOne((r) => r.url === `${baseUri}/Manufacturers`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('searchText')).toBe('acme');
      expect(req.request.params.get('pageNumber')).toBe('1');
      expect(req.request.params.get('pageSize')).toBe('100');
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });

    it('should use empty string as default searchText', () => {
      service.getManufacturers().subscribe();

      const req = httpController.expectOne((r) => r.url === `${baseUri}/Manufacturers`);
      expect(req.request.params.get('searchText')).toBe('');
      req.flush(mockResponse);
    });
  });
});
