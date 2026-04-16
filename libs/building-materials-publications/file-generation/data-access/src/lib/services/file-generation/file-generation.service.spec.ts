import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';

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
    it('should return mock manufacturers', fakeAsync(() => {
      let result: Manufacturer[] | undefined;

      service.getManufacturers().subscribe((response) => {
        result = response;
      });

      expect(result).toBeUndefined();

      tick(500);

      expect(result).toEqual([
        {
          id: '0',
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
        {
          id: '1',
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES General',
          fieldSetId: 2,
          section: '580',
          page: '12',
          manufacturerName: 'BXand Flex Fittings',
          subtitle: '',
          manufacturerUCC: '900070',
          tscZone: '0',
          manufacturerZone: '801',
          issueDate: '03/03/2026',
        },
        {
          id: '2',
          publicationType: 'ED',
          formatName: 'ED General',
          formatId: 1,
          fieldSetName: 'ED General',
          fieldSetId: 1,
          section: '360',
          page: '20',
          manufacturerName: 'Sea Gulloln',
          subtitle: '',
          manufacturerUCC: '785652',
          tscZone: '0',
          manufacturerZone: '802',
          issueDate: '03/07/2026',
        },
        {
          id: '3',
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES Multiven',
          fieldSetId: 3,
          section: '40',
          page: '20',
          manufacturerName: 'Panasonic Ventilation Fans',
          subtitle: '',
          manufacturerUCC: '37988',
          tscZone: '0',
          manufacturerZone: '803',
          issueDate: '03/10/2026',
        },
        {
          id: '4',
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES General',
          fieldSetId: 2,
          section: '40',
          page: '20',
          manufacturerName: 'Siltron',
          subtitle: 'Removed 12:15',
          manufacturerUCC: '37988',
          tscZone: '0',
          manufacturerZone: '803',
          issueDate: '03/12/2026',
        },
      ]);
    }));

    it('should call manufacturers http endpoint when mockResponse is false', () => {
      const expectedResponse: Manufacturer[] = [
        {
          id: '0',
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES General',
          fieldSetId: 2,
          section: '290',
          page: '12',
          manufacturerName: 'Test Manufacturer',
          subtitle: '',
          manufacturerUCC: '051712',
          tscZone: '0',
          manufacturerZone: '800',
          issueDate: '03/23/2026',
        },
      ];
      let result: Manufacturer[] | undefined;

      service.getManufacturers(false).subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(`${baseUri}/manufacturers`);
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
