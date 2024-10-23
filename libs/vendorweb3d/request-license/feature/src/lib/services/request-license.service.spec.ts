import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RequestLicenseService } from './request-license.service';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { RequestLicense } from '@hcworkspace/vendorweb3d/request-license/model';
import { MockModule } from 'ng-mocks';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { Vendorweb3dRequestLicenseFeatureModule } from '../vendorweb3d-request-license-feature.module';

describe('RequestLicenseService', () => {
  let httpTestingController: HttpTestingController;
  let requestLicenseService: RequestLicenseService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  const setupTestBed = (env: string) => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dRequestLicenseFeatureModule)],
      providers: [
        RequestLicenseService,
        { provide: CONTENT_BASE_URI, useValue: baseUri },
        { provide: ENVIRONMENT_TYPE, useValue: env },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    requestLicenseService = TestBed.inject(RequestLicenseService);
  };

  beforeEach(() => {
    setupTestBed('dev');
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should get items successfully', () => {
    const payload: RequestLicense = {
      companyName: 'Example Inc.',
      companyAddress: '123 Example Street',
      phoneNumber: '1234567890',
      numberOfProcurementLicenses: '1',
      numberOfVdcLicenses: '1',
    };

    requestLicenseService.requestLicense(payload).subscribe((data) => {
      expect(data).toEqual(payload);
    });

    const req = httpTestingController.expectOne(`${baseUri}/licenserequests`);
    expect(req.request.method).toEqual('POST');
    req.flush(payload);
  });
});
