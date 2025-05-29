import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ErrorHandlingInterceptorService } from './error-handling-interceptor.service';
import { CustomToastControlService } from '@hcworkspace/sxmobile/shared/feature';

describe('ErrorHandlingInterceptorService', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;
  let toastService: CustomToastControlService;

  beforeEach(() => {
    const toastServiceMock = {
      showToast: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: CustomToastControlService, useValue: toastServiceMock },
        { provide: HTTP_INTERCEPTORS, useClass: ErrorHandlingInterceptorService, multi: true },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    toastService = TestBed.inject(CustomToastControlService);

    jest.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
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

    expect(toastService.showToast).toHaveBeenCalled();
  });

  it('should not call toastService if request is successful', () => {
    httpClient.get('/test').subscribe((response) => {
      expect(response).toBeTruthy();
    });

    const req = httpMock.expectOne('/test');
    req.flush({ data: 'test data' });

    expect(toastService.showToast).not.toHaveBeenCalled();
  });

  it('should show error toast when offline and request is not for assets or token refresh', () => {
    jest.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

    httpClient.get('/test').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/test');
    const mockError = new HttpErrorResponse({
      status: 1000000,
      statusText: 'Test Error',
    });

    req.flush(null, mockError);

    expect(toastService.showToast).toHaveBeenCalled();
  });

  it('should not show error toast when request is for assets', () => {
    jest.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

    httpClient.get('/assets').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/assets');
    const mockError = new HttpErrorResponse({
      status: 1000000,
      statusText: 'Test Error',
    });

    req.flush(null, mockError);

    expect(toastService.showToast).not.toHaveBeenCalled();
  });

  it('should not show error toast when request is for authentication refresh', () => {
    jest.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

    httpClient.get('/authentication/refresh').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/authentication/refresh');
    const mockError = new HttpErrorResponse({
      status: 1000000,
      statusText: 'Test Error',
    });

    req.flush(null, mockError);

    expect(toastService.showToast).not.toHaveBeenCalled();
  });

  it(`should intercept an HTTP error and skip displaying a toast message
    when request url has "/licenses/v10/account", request method is "GET" and error status is 404`, () => {
    httpClient.get('/licenses/v10/account/').subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne('/licenses/v10/account/');
    const mockError = new HttpErrorResponse({
      status: 404,
      statusText: 'Not Found',
    });

    req.flush(null, mockError);

    expect(toastService.showToast).not.toHaveBeenCalled();
  });
});
