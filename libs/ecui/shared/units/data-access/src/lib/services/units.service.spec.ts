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
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: UnitConfig, useValue: { unitURI: apiUrl } }
      ]
    });

    service = TestBed.inject(UnitService);
    httpMock = TestBed.inject(HttpTestingController);

    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    // Verify that no unmatched requests are outstanding
    httpMock.verify();
  });

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('getUnitsMetaData', () => {
    it('should fetch units metadata with default language header', () => {
      const mockResponse: UnitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();

      service.getUnitsMetaData().subscribe(result => {
        expect(result).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Accept-Language')).toBe('en-US');
      req.flush(mockResponse);
    });

    it('should use language from localStorage if available', () => {
      localStorage.setItem('languageId', 'fr-FR');
      const mockResponse: UnitOfMeasureAndMetadata = new UnitOfMeasureAndMetadata();

      service.getUnitsMetaData().subscribe(result => {
        expect(result).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.headers.get('Accept-Language')).toBe('fr-FR');
      req.flush(mockResponse);
    });
  });

  describe('add', () => {
    it('should create a new unit', () => {
      const mockUnit: UnitDto = { id: '123', name: 'Test Unit' } as UnitDto;

      service.add<UnitDto>(mockUnit).subscribe(result => {
        expect(result).toEqual(mockUnit);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockUnit);
      req.flush(mockUnit);
    });
  });

  describe('update', () => {
    it('should update an existing unit', () => {
      const unitId = '123';
      const mockPatch = new JsonPatch();
      mockPatch.items = [{ op: 'replace', path: '/name', value: 'Updated Unit' }];
      const mockResponse: UnitDto = { id: unitId, name: 'Updated Unit' } as UnitDto;

      service.update<UnitDto>(unitId, mockPatch).subscribe(result => {
        expect(result).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/${unitId}`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(mockPatch.items);
      req.flush(mockResponse);
    });
  });

  describe('delete', () => {
    it('should delete a unit', () => {
      const unitId = '123';

      service.delete(unitId).subscribe(result => {
        expect(result).toBe(true);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/${unitId}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(true);
    });
  });

  describe('restore', () => {
    it('should restore a deleted unit', () => {
      const unitId = '123';
      const mockResponse: UnitDto = { id: unitId, name: 'Restored Unit' } as UnitDto;

      service.restore(unitId).subscribe(result => {
        expect(result).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/${unitId}/restore`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });

  describe('getRequestOptions', () => {
    it('should set Content-Type header correctly', () => {
      service.getUnitsMetaData().subscribe();

      const req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.headers.get('Content-Type')).toBe('application/json');
      req.flush({});
    });

    it('should maintain headers across multiple calls', () => {
      localStorage.setItem('languageId', 'es-ES');

      // First call
      service.getUnitsMetaData().subscribe();
      let req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.headers.get('Accept-Language')).toBe('es-ES');
      req.flush({});

      // Second call
      service.getUnitsMetaData().subscribe();
      req = httpMock.expectOne(`${apiUrl}/unitofmeasures/UnitsMetadata`);
      expect(req.request.headers.get('Accept-Language')).toBe('es-ES');
      req.flush({});
    });
  });
});
