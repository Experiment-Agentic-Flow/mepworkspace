import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSharedDataAccessModule } from '@hcworkspace/vendorweb3d/shared/data-access';
import { HttpResponse } from '@angular/common/http';
import { ContactUsService } from './contact-us.service';
import { CONTACT_US_MOCK } from '@hcworkspace/vendorweb3d/support/model';

describe('ContactUsService', () => {
  let service: ContactUsService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSharedDataAccessModule)],
      providers: [ContactUsService, { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(ContactUsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get challenge url', () => {
    const expectedUrl = baseUri + '/challenge';
    expect(service.getChallengeUrl()).toBe(expectedUrl);
  });

  it('should send contact us form successfully', () => {
    const mockResponse = new HttpResponse<{ status: number }>({ status: 202, statusText: 'Accepted' });

    service.sendContactUs(CONTACT_US_MOCK).subscribe((response) => {
      expect(response.status).toBe(202);
    });

    const req = httpMock.expectOne(`${baseUri}/contactus`);
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('should handle error when send contact us form', () => {
    const mockErrorResponse = new HttpResponse<{ status: number }>({ status: 400, statusText: 'Bad Request' });

    service.sendContactUs(CONTACT_US_MOCK).subscribe(
      () => fail('expected an error, not a response'),
      (error) => {
        expect(error.status).toBe(400);
      }
    );

    const req = httpMock.expectOne(`${baseUri}/contactus`);
    expect(req.request.method).toBe('POST');
    req.flush(mockErrorResponse, { status: 400, statusText: 'Bad Request' });
  });
});
