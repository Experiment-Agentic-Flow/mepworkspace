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

  it('should intercept an HTTP error and skip displaying a toast message when request url has "/licenses/v3/account", request method is "GET" and error status is 404', () => {
    httpClient.get('/licenses/v3/account/').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/licenses/v3/account/');
    const mockError = new HttpErrorResponse({
      status: 404,
      statusText: 'Not Found',
    });

    req.flush(null, mockError);

    expect(toastService.error).not.toHaveBeenCalled();
  });

  it('should intercept an HTTP error and skip displaying a toast message when request url has "api64.ipify.org", request method is "GET" and error status is 0', () => {
    httpClient.get('/api64.ipify.org/').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/api64.ipify.org/');
    const mockError = new HttpErrorResponse({
      status: 0,
      statusText: 'Unknown Error',
    });

    req.flush(null, mockError);

    expect(toastService.error).not.toHaveBeenCalled();
  });
});
