import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { GuestTermsService } from './guest-terms.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSharedDataAccessModule } from '@hcworkspace/vendorweb3d/shared/data-access';
import { IpServiceResponse } from '@hcworkspace/vendorweb3d/shared/model';
import { HttpResponse } from '@angular/common/http';
import { GUEST_TERMS_MOCK } from '@hcworkspace/vendorweb3d/shared/model';

describe('GuestTermsService', () => {
  let service: GuestTermsService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSharedDataAccessModule)],
      providers: [GuestTermsService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(GuestTermsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set guest terms complete', () => {
    service.guestTermsComplete.subscribe((value) => {
      expect(value).toBe(true);
    });
    service.setTermsComplete(true);
  });

  it('should set guest terms popup type', () => {
    service.guestTermsPopupType.subscribe((value) => {
      expect(value).toBe('info');
    });
    service.setTermsPopupType('info');
  });

  it('should set guest terms successfully', () => {
    const mockResponse = new HttpResponse<any>({ status: 202, statusText: 'Accepted' });

    service.setGuestTerms(GUEST_TERMS_MOCK).subscribe((response) => {
      expect(response.status).toBe(202);
    });

    const req = httpMock.expectOne(`${baseUri}/terms`);
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('should handle error when setting guest terms', () => {
    const mockErrorResponse = new HttpResponse<any>({ status: 400, statusText: 'Bad Request' });

    service.setGuestTerms(GUEST_TERMS_MOCK).subscribe(
      (response) => fail('expected an error, not a response'),
      (error) => {
        expect(error.status).toBe(400);
      }
    );

    const req = httpMock.expectOne(`${baseUri}/terms`);
    expect(req.request.method).toBe('POST');
    req.flush(mockErrorResponse, { status: 400, statusText: 'Bad Request' });
  });

  it('should retrieve user IP address successfully', () => {
    const mockResponse: IpServiceResponse = { ip: '127.0.0.1' };

    service.getUserIp().subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(service.ipServiceUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle error when retrieving user IP address', () => {
    service.getUserIp().subscribe((response) => {
      expect(response).toEqual({ ip: null });
    });

    const req = httpMock.expectOne(service.ipServiceUrl);
    expect(req.request.method).toBe('GET');
    req.flush(null, { status: 500, statusText: 'Server Error' });
  });
});
