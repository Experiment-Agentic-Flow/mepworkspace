import { HttpErrorResponse, HttpHandler, HttpRequest } from '@angular/common/http';
import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ApiErrors, DataAccessFacade } from '@hcworkspace/fabui/shared/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { of, throwError } from 'rxjs';
import { ErrorHandlingInterceptorService } from './error-handling-interceptor.service';

describe('ErrorHandlingInterceptorService', () => {
  let service: ErrorHandlingInterceptorService;
  let mockDataAccessFacade: Partial<DataAccessFacade>;
  let mockToastService: jest.Mocked<MepToastService>;
  let mockHttpHandler: jest.Mocked<HttpHandler>;
  let apiErrorsSignal: WritableSignal<ApiErrors | null>;

  beforeEach(() => {
    apiErrorsSignal = signal<ApiErrors | null>(null);

    mockDataAccessFacade = {
      apiErrors: apiErrorsSignal,
    };

    mockToastService = {
      error: jest.fn(),
    } as any;

    mockHttpHandler = {
      handle: jest.fn(),
    } as any;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      providers: [
        ErrorHandlingInterceptorService,
        { provide: DataAccessFacade, useValue: mockDataAccessFacade },
        { provide: MepToastService, useValue: mockToastService },
      ],
    });

    service = TestBed.inject(ErrorHandlingInterceptorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('intercept', () => {
    let mockRequest: HttpRequest<unknown>;

    beforeEach(() => {
      mockRequest = new HttpRequest('GET', '/api/test');
    });

    it('should pass through successful requests', (done) => {
      const mockResponse = { data: 'test' };
      mockHttpHandler.handle.mockReturnValue(of(mockResponse as any));

      service.intercept(mockRequest, mockHttpHandler).subscribe({
        next: (response) => {
          expect(response).toEqual(mockResponse as any);
          expect(mockToastService.error).not.toHaveBeenCalled();
          expect(apiErrorsSignal()).toBeNull();
          done();
        },
      });
    });

    it('should set API errors when error has structured error data', (done) => {
      const errorResponse = new HttpErrorResponse({
        error: {
          title: 'Validation Error',
          errors: {
            field1: ['Error message 1'],
            field2: ['Error message 2'],
          },
        },
        status: 400,
        statusText: 'Bad Request',
      });

      mockHttpHandler.handle.mockReturnValue(throwError(() => errorResponse));

      service.intercept(mockRequest, mockHttpHandler).subscribe({
        error: (error: HttpErrorResponse) => {
          const apiErrors = apiErrorsSignal();
          expect(apiErrors).toEqual({
            title: 'Validation Error',
            errors: {
              field1: ['Error message 1'],
              field2: ['Error message 2'],
            },
          });
          expect(mockToastService.error).not.toHaveBeenCalled();
          expect(error).toBe(errorResponse);
          done();
        },
      });
    });

    it('should show toast when error has title but no structured errors', (done) => {
      const errorResponse = new HttpErrorResponse({
        error: {
          title: 'General Error Message',
        },
        status: 500,
        statusText: 'Internal Server Error',
      });

      mockHttpHandler.handle.mockReturnValue(throwError(() => errorResponse));

      service.intercept(mockRequest, mockHttpHandler).subscribe({
        error: (error: HttpErrorResponse) => {
          expect(mockToastService.error).toHaveBeenCalledWith('General Error Message', undefined, 5000);
          expect(apiErrorsSignal()).toBeNull();
          expect(error).toBe(errorResponse);
          done();
        },
      });
    });

    it('should show default toast message when error has no title', (done) => {
      const errorResponse = new HttpErrorResponse({
        error: {},
        status: 404,
        statusText: 'Not Found',
      });

      mockHttpHandler.handle.mockReturnValue(throwError(() => errorResponse));

      const transloco = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(transloco, 'translate');
      service.intercept(mockRequest, mockHttpHandler).subscribe({
        next: () => fail('Should have errored'),
        error: (error: HttpErrorResponse) => {
          // Verify translate was called with the correct parameters
          expect(translateSpy).toHaveBeenCalledWith(
            'errors.general',
            { statusCode: 404, statusText: 'Not Found' }
          );
          // Verify toast service was called with the translated message
          expect(mockToastService.error).toHaveBeenCalled();
          expect(apiErrorsSignal()).toBeNull();
          expect(error).toBe(errorResponse);
          done();
        },
      });
    });

    it('should show default toast message for network errors', (done) => {
      const errorResponse = new HttpErrorResponse({
        error: new ProgressEvent('error'),
        status: 0,
        statusText: 'Unknown Error',
      });

      mockHttpHandler.handle.mockReturnValue(throwError(() => errorResponse));

      const transloco = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(transloco, 'translate');
      service.intercept(mockRequest, mockHttpHandler).subscribe({
        next: () => fail('Should have errored'),
        error: (error: HttpErrorResponse) => {
          // Verify translate was called with the correct parameters
          expect(translateSpy).toHaveBeenCalledWith(
            'errors.general',
            { statusCode: 0, statusText: 'Unknown Error' }
          );
          // Verify toast service was called with the translated message
          expect(mockToastService.error).toHaveBeenCalled();
          expect(apiErrorsSignal()).toBeNull();
          expect(error).toBe(errorResponse);
          done();
        },
      });
    });

    it('should handle error with title and structured errors together', (done) => {
      const errorResponse = new HttpErrorResponse({
        error: {
          title: 'Validation Failed',
          errors: {
            email: ['Email is required'],
            password: ['Password must be at least 8 characters'],
          },
        },
        status: 422,
        statusText: 'Unprocessable Entity',
      });

      mockHttpHandler.handle.mockReturnValue(throwError(() => errorResponse));

      service.intercept(mockRequest, mockHttpHandler).subscribe({
        error: (error: HttpErrorResponse) => {
          const apiErrors = apiErrorsSignal();
          expect(apiErrors).toEqual({
            title: 'Validation Failed',
            errors: {
              email: ['Email is required'],
              password: ['Password must be at least 8 characters'],
            },
          });
          expect(mockToastService.error).not.toHaveBeenCalled();
          expect(error).toBe(errorResponse);
          done();
        },
      });
    });

    it('should treat string error data as non-structured and show toast', (done) => {
      const errorResponse = new HttpErrorResponse({
        error: {
          title: 'Error Title',
          errors: 'This is a string error message',
        },
        status: 500,
        statusText: 'Internal Server Error',
      });

      mockHttpHandler.handle.mockReturnValue(throwError(() => errorResponse));

      service.intercept(mockRequest, mockHttpHandler).subscribe({
        error: (error: HttpErrorResponse) => {
          expect(mockToastService.error).toHaveBeenCalledWith('Error Title', undefined, 5000);
          expect(apiErrorsSignal()).toBeNull();
          expect(error).toBe(errorResponse);
          done();
        },
      });
    });

    it('should always re-throw the error after handling', (done) => {
      const errorResponse = new HttpErrorResponse({
        error: { title: 'Test Error' },
        status: 500,
        statusText: 'Internal Server Error',
      });

      mockHttpHandler.handle.mockReturnValue(throwError(() => errorResponse));

      service.intercept(mockRequest, mockHttpHandler).subscribe({
        next: () => {
          fail('Should not succeed');
        },
        error: (error: HttpErrorResponse) => {
          expect(error).toBe(errorResponse);
          done();
        },
      });
    });
  });
});
