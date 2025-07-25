import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CompanySetupService } from './company-setup.service';
import { environment } from '../../../environments/environment';
import { HttpErrorResponse } from '@angular/common/http';

describe('CompanySetupService', () => {
  let service: CompanySetupService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CompanySetupService]
    });
    service = TestBed.inject(CompanySetupService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('importCostLibraryCompanyDataAndCheckStatus', () => {
    const mockResponse = 'In progress';
    const expectedUrl = `${environment.costLibraryURI}/companysetup`;

    it('should make a POST request to the correct endpoint', () => {
      service.importCostLibraryCompanyDataAndCheckStatus().subscribe();
      
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});
      req.flush(mockResponse);
    });

    it('should handle HTTP errors', () => {
      const errorMessage = 'Error importing company data';
      const errorStatus = 500;
      
      service.importCostLibraryCompanyDataAndCheckStatus().subscribe({
        next: () => fail('Expected an error, not a successful response'),
        error: (error: HttpErrorResponse) => {
          expect(error.status).toBe(errorStatus);
          expect(error.statusText).toBe('Server Error');
          expect(error.error).toBe(errorMessage);
        }
      });
      
      const req = httpMock.expectOne(expectedUrl);
      req.flush(errorMessage, {
        status: errorStatus,
        statusText: 'Server Error'
      });
    });
  });

   describe('importUnitsCompanyDataAndCheckStatus', () => {
    const mockResponse = 'In progress';
    const expectedUrl = `${environment.unitURI}/companysetup`;

    it('should make a POST request to the correct endpoint', () => {
      service.importUnitsCompanyDataAndCheckStatus().subscribe();
      
      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});
      req.flush(mockResponse);
    });

    it('should handle HTTP errors', () => {
      const errorMessage = 'Error importing company data';
      const errorStatus = 500;
      
      service.importUnitsCompanyDataAndCheckStatus().subscribe({
        next: () => fail('Expected an error, not a successful response'),
        error: (error: HttpErrorResponse) => {
          expect(error.status).toBe(errorStatus);
          expect(error.statusText).toBe('Server Error');
          expect(error.error).toBe(errorMessage);
        }
      });
      
      const req = httpMock.expectOne(expectedUrl);
      req.flush(errorMessage, {
        status: errorStatus,
        statusText: 'Server Error'
      });
    });
  });
});
