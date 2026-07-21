import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UnitService } from './units.service';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitConfig } from '../config/unit.config';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { UnitDto } from '../models/dto/unit-dto';

describe(UnitService.name, () => {
  let service: UnitService;
  let httpMock: HttpTestingController;
  const apiUrl = 'http://service/units';

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: UnitConfig, useValue: { unitURI: apiUrl } }],
    });

    service = TestBed.inject(UnitService);
    httpMock = TestBed.inject(HttpTestingController);

    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('getUnitsMetaData', () => {
    it('should fetch units metadata with default language header when no languageId is stored', () => {
      const mockResponse: UnitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();

      service.getUnitsMetaData().subscribe((result) => {
        expect(result).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Accept-Language')).toBe('en-US');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush(mockResponse);
    });

    it('should use language from localStorage when languageId is set', () => {
      localStorage.setItem('languageId', 'fr-FR');
      const mockResponse: UnitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();

      service.getUnitsMetaData().subscribe((result) => {
        expect(result).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Accept-Language')).toBe('fr-FR');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush(mockResponse);
    });

    it('should preserve Accept-Language header across consecutive calls when languageId is set', () => {
      localStorage.setItem('languageId', 'es-ES');

      service.getUnitsMetaData().subscribe();
      let req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.headers.get('Accept-Language')).toBe('es-ES');
      req.flush({});

      service.getUnitsMetaData().subscribe();
      req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.headers.get('Accept-Language')).toBe('es-ES');
      req.flush({});
    });
  });

  describe('add', () => {
    it('should POST unit to the correct endpoint when adding a new unit', () => {
      const mockUnit: UnitDto = { id: '123', name: 'Test Unit' } as UnitDto;

      service.add<UnitDto>(mockUnit).subscribe((result) => {
        expect(result).toEqual(mockUnit);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockUnit);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush(mockUnit);
    });
  });

  describe('update', () => {
    it('should PATCH unit with patch items to the correct endpoint when updating an existing unit', () => {
      const unitId = '123';
      const mockPatch = new JsonPatch();
      mockPatch.items = [{ op: 'replace', path: '/name', value: 'Updated Unit' }];
      const mockResponse: UnitDto = { id: unitId, name: 'Updated Unit' } as UnitDto;

      service.update<UnitDto>(unitId, mockPatch).subscribe((result) => {
        expect(result).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/${unitId}`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(mockPatch.items);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush(mockResponse);
    });
  });

  describe('delete', () => {
    it('should DELETE unit at the correct endpoint when given a valid unit id', () => {
      const unitId = '123';

      service.delete(unitId).subscribe((result) => {
        expect(result).toBe(true);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/${unitId}`);
      expect(req.request.method).toBe('DELETE');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush(true);
    });
  });

  describe('restore', () => {
    it('should GET from the restore endpoint and return the restored unit when given a valid unit id', () => {
      const unitId = '123';
      const mockResponse: UnitDto = { id: unitId, name: 'Restored Unit' } as UnitDto;

      service.restore(unitId).subscribe((result) => {
        expect(result).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/${unitId}/restore`);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush(mockResponse);
    });
  });
});
