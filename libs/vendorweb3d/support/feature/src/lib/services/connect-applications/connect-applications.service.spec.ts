import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSharedDataAccessModule } from '@hcworkspace/vendorweb3d/shared/data-access';
import { HttpResponse } from '@angular/common/http';
import {
  CONNECT_APPLICATION_FILE_MOCK,
  CONNECT_APPLICATION_MOCK,
  CONNECT_APPLICATION_TYPE_MOCK,
} from '@hcworkspace/vendorweb3d/support/model';
import { ConnectApplicationService } from './connect-applications.service';

describe('ConnectApplicationService', () => {
  let service: ConnectApplicationService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSharedDataAccessModule)],
      providers: [ConnectApplicationService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(ConnectApplicationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get connect applications', () => {
    const mockResponse = new HttpResponse({ status: 200, statusText: 'Ok', body: CONNECT_APPLICATION_MOCK });

    service.getConnectApplications().subscribe((response) => {
      expect(response).toBe(CONNECT_APPLICATION_MOCK);
    });

    const req = httpMock.expectOne(`${baseUri}/appConnectors`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle error when get connect applications', () => {
    const mockErrorResponse = new HttpResponse<{ status: number }>({ status: 400, statusText: 'Bad Request' });

    service.getConnectApplications().subscribe(
      () => fail('expected an error, not a response'),
      (error) => {
        expect(error.status).toBe(400);
      }
    );

    const req = httpMock.expectOne(`${baseUri}/appConnectors`);
    expect(req.request.method).toBe('GET');
    req.flush(mockErrorResponse, { status: 400, statusText: 'Bad Request' });
  });

  it('should get connect application by id', () => {
    const mockResponse = new HttpResponse<string>({
      status: 200,
      statusText: 'Ok',
      body: CONNECT_APPLICATION_FILE_MOCK,
    });

    service
      .getConnectApplicationById(CONNECT_APPLICATION_TYPE_MOCK, CONNECT_APPLICATION_FILE_MOCK)
      .subscribe((response) => {
        expect(response).toBe(CONNECT_APPLICATION_FILE_MOCK);
      });

    const req = httpMock.expectOne(
      `${baseUri}/appConnectors/${CONNECT_APPLICATION_TYPE_MOCK}?FileId=${CONNECT_APPLICATION_FILE_MOCK}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle error when get connect application by id', () => {
    const mockErrorResponse = new HttpResponse<{ status: number }>({ status: 400, statusText: 'Bad Request' });

    service.getConnectApplicationById(CONNECT_APPLICATION_TYPE_MOCK, CONNECT_APPLICATION_FILE_MOCK).subscribe(
      () => fail('expected an error, not a response'),
      (error) => {
        expect(error.status).toBe(400);
      }
    );

    const req = httpMock.expectOne(
      `${baseUri}/appConnectors/${CONNECT_APPLICATION_TYPE_MOCK}?FileId=${CONNECT_APPLICATION_FILE_MOCK}`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockErrorResponse, { status: 400, statusText: 'Bad Request' });
  });
});
