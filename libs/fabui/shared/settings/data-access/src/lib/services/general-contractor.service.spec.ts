import { provideHttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SettingsDataAccessConfig } from '../config/settings.config';
import { GeneralContractorService } from './general-contractor.service';

describe('GeneralContractorService', () => {
  let subject: GeneralContractorService;
  let httpMock: HttpTestingController;
  let corsaApiUrl: string;

  beforeEach(() => {
    corsaApiUrl = 'http://api.test';
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        GeneralContractorService,
        { provide: SettingsDataAccessConfig, useValue: { corsaApiUrl } as SettingsDataAccessConfig },
      ],
    });

    subject = TestBed.inject(GeneralContractorService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('searchGeneralContractors', () => {
    it('should call the API with keyword search when filter is provided', () => {
      // Arrange
      const filter = 'Alpha';
      const mockResponse = {
        data: [
          { id: 'gc-1', name: 'Alpha Mechanical' },
          { id: 'gc-2', name: 'Alpha Electric' },
        ],
        pagination: { pageIndex: 0, pageSize: 100, totalItems: 2, totalPages: 1 },
      };

      let result: { id: string; name: string }[] | undefined;

      // Act
      subject.searchGeneralContractors(filter).subscribe((items) => {
        result = items;
      });

      // Assert
      const req = httpMock.expectOne(`${corsaApiUrl}/generalcontractor/search`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        pagination: { pageIndex: 0, pageSize: 100 },
        search: {
          keyword: {
            value: filter,
            fields: ['name'],
          },
        },
      });
      req.flush(mockResponse);
      expect(result).toEqual([
        { id: 'gc-1', name: 'Alpha Mechanical' },
        { id: 'gc-2', name: 'Alpha Electric' },
      ]);
    });

    it('should call the API without search criteria when no filter is provided', () => {
      // Arrange
      const mockResponse = {
        data: [
          { id: 'gc-1', name: 'Alpha Mechanical' },
          { id: 'gc-2', name: 'Alpha Electric' },
          { id: 'gc-3', name: 'Beta Plumbing' },
        ],
        pagination: { pageIndex: 0, pageSize: 100, totalItems: 3, totalPages: 1 },
      };

      let result: { id: string; name: string }[] | undefined;

      // Act
      subject.searchGeneralContractors().subscribe((items) => {
        result = items;
      });

      // Assert
      const req = httpMock.expectOne(`${corsaApiUrl}/generalcontractor/search`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        pagination: { pageIndex: 0, pageSize: 100 },
      });
      req.flush(mockResponse);
      expect(result).toEqual([
        { id: 'gc-1', name: 'Alpha Mechanical' },
        { id: 'gc-2', name: 'Alpha Electric' },
        { id: 'gc-3', name: 'Beta Plumbing' },
      ]);
    });

    it('should treat whitespace-only filter as no filter', () => {
      // Arrange
      const mockResponse = {
        data: [
          { id: 'gc-1', name: 'Alpha Mechanical' },
          { id: 'gc-2', name: 'Alpha Electric' },
          { id: 'gc-3', name: 'Beta Plumbing' },
        ],
        pagination: { pageIndex: 0, pageSize: 100, totalItems: 3, totalPages: 1 },
      };

      let result: { id: string; name: string }[] | undefined;

      // Act
      subject.searchGeneralContractors('   ').subscribe((items) => {
        result = items;
      });

      // Assert
      const req = httpMock.expectOne(`${corsaApiUrl}/generalcontractor/search`);
      expect(req.request.body).toEqual({
        pagination: { pageIndex: 0, pageSize: 100 },
      });
      req.flush(mockResponse);
      expect(result).toEqual([
        { id: 'gc-1', name: 'Alpha Mechanical' },
        { id: 'gc-2', name: 'Alpha Electric' },
        { id: 'gc-3', name: 'Beta Plumbing' },
      ]);
    });

    it('should return empty array when API returns no data', () => {
      // Arrange
      const mockResponse = {
        data: [],
        pagination: { pageIndex: 0, pageSize: 100, totalItems: 0, totalPages: 0 },
      };

      let result: { id: string; name: string }[] | undefined;

      // Act
      subject.searchGeneralContractors('NonExistent').subscribe((items) => {
        result = items;
      });

      // Assert
      const req = httpMock.expectOne(`${corsaApiUrl}/generalcontractor/search`);
      req.flush(mockResponse);
      expect(result).toEqual([]);
    });

    it('should return empty array when API returns null data', () => {
      let result: { id: string; name: string }[] | undefined;

      subject.searchGeneralContractors().subscribe((items) => {
        result = items;
      });

      const req = httpMock.expectOne(`${corsaApiUrl}/generalcontractor/search`);
      req.flush({ data: null });
      expect(result).toEqual([]);
    });
  });

  describe('createGeneralContractor', () => {
    it('should call the API to create a general contractor', () => {
      // Arrange
      const name = 'New Contractor';
      const mockResponse = {
        id: 'gc-new-1',
        name: name,
      };

      let result: { id: string; name: string } | undefined;

      // Act
      subject.createGeneralContractor(name).subscribe((item) => {
        result = item;
      });

      // Assert
      const req = httpMock.expectOne(`${corsaApiUrl}/generalcontractor`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ name });
      req.flush(mockResponse);
      expect(result).toEqual({ id: 'gc-new-1', name });
    });

    it('should handle creation with special characters in name', () => {
      // Arrange
      const name = 'Contractor & Sons, Inc.';
      const mockResponse = {
        id: 'gc-new-2',
        name: name,
      };

      let result: { id: string; name: string } | undefined;

      // Act
      subject.createGeneralContractor(name).subscribe((item) => {
        result = item;
      });

      // Assert
      const req = httpMock.expectOne(`${corsaApiUrl}/generalcontractor`);
      expect(req.request.body).toEqual({ name });
      req.flush(mockResponse);
      expect(result).toEqual({ id: 'gc-new-2', name });
    });
  });
});
