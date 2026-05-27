import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ErrorHandlingInterceptorService } from './error-handling-interceptor.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AccessManagerService } from '@hcworkspace/building-materials-publications/file-generation/feature';

describe('ErrorHandlingInterceptorService', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;
  let toastService: MepToastService;
  let accessManagerService: AccessManagerService;

  beforeEach(() => {
    jest.resetAllMocks();

    const toastServiceMock = {
      error: jest.fn(),
    };

    const accessManagerServiceMock = {
      setAppForbiddenAccess: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: MepToastService, useValue: toastServiceMock },
        { provide: AccessManagerService, useValue: accessManagerServiceMock },
        { provide: HTTP_INTERCEPTORS, useClass: ErrorHandlingInterceptorService, multi: true },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    toastService = TestBed.inject(MepToastService);
    accessManagerService = TestBed.inject(AccessManagerService);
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

  it('should call setAppForbiddenAccess(false) when request is successful', () => {
    httpClient.get('/test').subscribe();

    const req = httpMock.expectOne('/test');
    req.flush({ data: 'test data' });

    expect(accessManagerService.setAppForbiddenAccess).toHaveBeenCalledWith(false);
  });

  it('should call setAppForbiddenAccess(true) when error status is 403', () => {
    httpClient.get('/test').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/test');
    const mockError = new HttpErrorResponse({
      status: 403,
      statusText: 'Forbidden',
    });

    req.flush(null, mockError);

    expect(accessManagerService.setAppForbiddenAccess).toHaveBeenCalledWith(true);
    expect(toastService.error).not.toHaveBeenCalled();
  });

  it(`should intercept an HTTP error and skip displaying a toast message
    when request url has "/licenses/v3/account", request method is "GET" and error status is 404`, () => {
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

  it(`should intercept an HTTP error and skip displaying a toast message when request url has "api64.ipify.org", 
    request method is "GET" and error status is 0`, () => {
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

  it(`should intercept an HTTP error and skip displaying a toast message when error status is 400`, () => {
    httpClient.get('/test').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/test');
    const mockError = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
    });

    req.flush(null, mockError);

    expect(toastService.error).not.toHaveBeenCalled();
  });
});
