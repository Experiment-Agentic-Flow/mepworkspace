import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ErrorHandlingInterceptorService } from './error-handling-interceptor.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('ErrorHandlingInterceptorService', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;
  let toastService: MepToastService;
  let interceptor: ErrorHandlingInterceptorService;

  beforeEach(() => {
    const toastServiceMock = {
      error: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: MepToastService, useValue: toastServiceMock },
        { provide: HTTP_INTERCEPTORS, useClass: ErrorHandlingInterceptorService, multi: true },
      ],
    });

    interceptor = TestBed.inject(ErrorHandlingInterceptorService);
    httpMock = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    toastService = TestBed.inject(MepToastService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should intercept an HTTP error and display a toast message', () => {
    httpClient.get('/test').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/test');
    const mockError = new HttpErrorResponse({
      status: 500,
      statusText: 'Server Error',
    });

    req.flush(null, mockError);

    expect(toastService.error).toHaveBeenCalledWith(
      'Something went wrong! Please, try again',
      'api-error-toast-message',
      5000
    );
  });

  it('should not call toastService if request is successful', () => {
    httpClient.get('/test').subscribe((response) => {
      expect(response).toBeTruthy();
    });

    const req = httpMock.expectOne('/test');
    req.flush({ data: 'test data' });

    expect(toastService.error).not.toHaveBeenCalled();
  });
});
