import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TargetField } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { TargetFieldsService } from './target-fields.service';

describe('TargetFieldsService', () => {
  let service: TargetFieldsService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(TargetFieldsService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTargetFields', () => {
    const mockTargetFields: TargetField[] = [
      { name: 'ProductName', dataType: 'string', required: true },
      { name: 'Price', dataType: 'number', required: false },
    ];

    it('should GET from /targetfields with fileId as query param', () => {
      let result: TargetField[] | undefined;

      service.getTargetFields('file-123').subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/TargetFields?fileId=file-123`);
      expect(req.request.method).toBe('GET');
      req.flush(mockTargetFields);

      expect(result).toEqual(mockTargetFields);
    });
  });
});
