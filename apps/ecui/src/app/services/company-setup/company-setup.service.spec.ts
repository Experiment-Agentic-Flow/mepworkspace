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
      providers: [CompanySetupService],
    });
    service = TestBed.inject(CompanySetupService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    // COVERAGE_ONLY
    expect(service).toBeTruthy();
  });

  describe('importCostLibraryCompanyDataAndCheckStatus', () => {
    const mockResponse = 'In progress';
    const expectedUrl = `${environment.costLibraryURI}/companysetup`;

    it('should POST to the cost library companysetup endpoint and return the status response when called', () => {
      let emittedValue: string | undefined;

      service.importCostLibraryCompanyDataAndCheckStatus().subscribe((value) => {
        emittedValue = value;
      });

      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});
      req.flush(mockResponse);

      expect(emittedValue).toBe(mockResponse);
    });

    it('should propagate the HTTP error when the cost library companysetup endpoint returns a server error', (done: DoneFn) => {
      const errorMessage = 'Error importing company data';
      const errorStatus = 500;

      service.importCostLibraryCompanyDataAndCheckStatus().subscribe({
        next: () => fail('Expected an error, not a successful response'),
        error: (error: HttpErrorResponse) => {
          expect(error.status).toBe(errorStatus);
          expect(error.statusText).toBe('Server Error');
          expect(error.error).toBe(errorMessage);
          done();
        },
      });

      const req = httpMock.expectOne(expectedUrl);
      req.flush(errorMessage, {
        status: errorStatus,
        statusText: 'Server Error',
      });
    });
  });

  describe('importUnitsCompanyDataAndCheckStatus', () => {
    const mockResponse = 'In progress';
    const expectedUrl = `${environment.unitURI}/companysetup`;

    it('should POST to the units companysetup endpoint and return the status response when called', () => {
      let emittedValue: string | undefined;

      service.importUnitsCompanyDataAndCheckStatus().subscribe((value) => {
        emittedValue = value;
      });

      const req = httpMock.expectOne(expectedUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});
      req.flush(mockResponse);

      expect(emittedValue).toBe(mockResponse);
    });

    it('should propagate the HTTP error when the units companysetup endpoint returns a server error', (done: DoneFn) => {
      const errorMessage = 'Error importing company data';
      const errorStatus = 500;

      service.importUnitsCompanyDataAndCheckStatus().subscribe({
        next: () => fail('Expected an error, not a successful response'),
        error: (error: HttpErrorResponse) => {
          expect(error.status).toBe(errorStatus);
          expect(error.statusText).toBe('Server Error');
          expect(error.error).toBe(errorMessage);
          done();
        },
      });

      const req = httpMock.expectOne(expectedUrl);
      req.flush(errorMessage, {
        status: errorStatus,
        statusText: 'Server Error',
      });
    });
  });
});
