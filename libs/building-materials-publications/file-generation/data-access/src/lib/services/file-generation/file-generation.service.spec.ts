import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import {
  Export,
  FieldSet,
  Format,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials-publications/file-generation/tokens';

import { FileGenerationService } from './file-generation.service';

describe('FileGenerationService', () => {
  let service: FileGenerationService;
  let httpTestingController: HttpTestingController;
  const baseUri = 'url';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        FileGenerationService,
        { provide: CONTENT_BASE_URI, useValue: baseUri },
      ],
    });

    service = TestBed.inject(FileGenerationService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('getExports', () => {
    it('should call exports http endpoint', () => {
      const expectedResponse: Export[] = [
        {
          id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
          publicationType: 'ED',
          fileName: 'ED_880-011-000_WIREMOLD_786776.pdf',
        } as Export,
      ];
      let result: Export[] | undefined;

      service.getExports().subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(`${baseUri}/Exports`);
      expect(request.request.method).toBe('GET');

      request.flush(expectedResponse);

      expect(result).toEqual(expectedResponse);
    });
  });

  describe('getPublicationTypes', () => {
    it('should call publication types http endpoint', () => {
      const expectedResponse: PublicationType[] = [{ publicationKey: 10, shortName: 'TEST', name: 'Test Publication' }];
      let result: PublicationType[] | undefined;

      service.getPublicationTypes().subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(`${baseUri}/Types`);
      expect(request.request.method).toBe('GET');

      request.flush(expectedResponse);

      expect(result).toEqual(expectedResponse);
    });
  });

  describe('getManufacturers', () => {
    it('should call manufacturers http endpoint with publication key', () => {
      let result: Manufacturer[] | undefined;
      const publicationKey = 1;

      const expectedResponse: Manufacturer[] = [
        {
          docSelectKey: 1,
          publicationKey: publicationKey,
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES General',
          fieldSetId: 2,
          section: '290',
          page: '12',
          manufacturerName: 'Easton Bussman',
          subtitle: '',
          manufacturerUCC: '051712',
          tscZone: '0',
          manufacturerZone: '800',
          issueDate: '03/23/2026',
        },
      ];

      service.getManufacturers(publicationKey).subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(`${baseUri}/Selections/${publicationKey}`);
      expect(request.request.method).toBe('GET');

      request.flush(expectedResponse);

      expect(result).toEqual(expectedResponse);
    });
  });

  describe('getFormats', () => {
    it('should call formats http endpoint', () => {
      const expectedResponse: Format[] = [{ key: 10, name: 'Test Format' }];
      let result: Format[] | undefined;

      service.getFormats().subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(`${baseUri}/Formats`);
      expect(request.request.method).toBe('GET');

      request.flush(expectedResponse);

      expect(result).toEqual(expectedResponse);
    });
  });

  describe('getFieldSets', () => {
    it('should call fieldSets http endpoint', () => {
      const expectedResponse: FieldSet[] = [{ key: 10, name: 'Test FieldSet' }];
      let result: FieldSet[] | undefined;

      service.getFieldSets().subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(`${baseUri}/FieldSets`);
      expect(request.request.method).toBe('GET');

      request.flush(expectedResponse);

      expect(result).toEqual(expectedResponse);
    });
  });
});
