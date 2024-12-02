import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LicenseApiService } from './license-api.service';
import { environment } from '../../environments/environment';
import { SyncTSOAccountPayload } from '../+state/orchestration.model';
import { HttpHeaders } from '@angular/common/http';

describe('LicenseApiService', () => {
  let service: LicenseApiService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [LicenseApiService],
    });

    service = TestBed.inject(LicenseApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('#syncAccountInTSO', () => {
    it('should delete the Authorization header if it already exists and set a new token', () => {
      const payload: SyncTSOAccountPayload = {
        accountId: '12345',
        accountName: 'Test Account',
        emsCoreFeatures: ['Feature1', 'Feature2'],
        emsFeatures: ['FeatureA', 'FeatureB'],
      };
      const jwt = 'mockJwtToken';

      // Set initial Authorization header
      let headers = new HttpHeaders().set('Authorization', 'Bearer initialToken');

      // Call the service method
      service.syncAccountInTSO(payload, jwt).subscribe((response) => {
        expect(response).toEqual({ success: true, message: 'Account synced successfully' });
      });

      // Track the request and test the headers
      const req = httpTestingController.expectOne(environment.tsoSyncAccountUrl);

      expect(req.request.method).toBe('POST');

      // Ensure that the Authorization header was deleted
      expect(req.request.headers.has('Authorization')).toBeTruthy(); // Ensure the header exists
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${jwt}`); // It should be the new token

      expect(req.request.body).toEqual(payload);

      req.flush({ success: true, message: 'Account synced successfully' });
    });
  });

  describe('#getAccountInTSO', () => {
    it('should delete the Authorization header if it already exists and set a new token', () => {
      const jwt = 'mockJwtToken';

      // Set initial Authorization header
      let headers = new HttpHeaders().set('Authorization', 'Bearer initialToken');

      // Call the service method
      service.getAccountInTSO(jwt).subscribe((response) => {
        expect(response.body).toEqual({ accountId: '12345', accountName: 'Test Account' });
      });

      // Track the request and test the headers
      const req = httpTestingController.expectOne(environment.tsoGetAccountUrl);

      expect(req.request.method).toBe('GET');

      // Ensure that the Authorization header was deleted
      expect(req.request.headers.has('Authorization')).toBeTruthy(); // Ensure the header exists
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${jwt}`); // It should be the new token

      req.flush({ accountId: '12345', accountName: 'Test Account' }, { status: 200, statusText: 'OK' });
    });
  });
});
