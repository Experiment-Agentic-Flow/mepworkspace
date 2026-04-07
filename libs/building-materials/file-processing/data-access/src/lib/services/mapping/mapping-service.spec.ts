import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TargetField } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { MappingService } from './mapping.service';

describe('MappingService', () => {
  let service: MappingService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(MappingService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getMappingTargetFields', () => {
    const mockTargetFields: TargetField[] = [
      { name: 'ProductName', dataType: 'string', required: true },
      { name: 'Price', dataType: 'number', required: false },
    ];

    it('should GET from /Mapping/TargetFields', () => {
      let result: TargetField[] | undefined;

      service.getMappingTargetFields().subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/Mapping/TargetFields`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTargetFields);

      expect(result).toEqual(mockTargetFields);
    });
  });
});
