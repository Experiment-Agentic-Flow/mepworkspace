import { TestBed } from '@angular/core/testing';
import { DistributorErpRegistration } from '../models/erp-registration-service/responses/distributor-erp-registration.model';
import { PricingConfiguration } from '../models/erp-registration-service/responses/pricing-configuration.model';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ERP_REGISTRATION_BASE_URI } from './token';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { ErpRegistrationService } from './erp-registration.service';

describe('ErpRegistrationService', () => {
  let mockDistributorErpRegistration: DistributorErpRegistration;

  beforeEach(() => {
    mockDistributorErpRegistration = {
      id: '1',
      companyCode: 'COMP123',
      distributorId: 'DIST123',
      pricingConfiguration: {
        priceListId: 'PL1',
        currencyCode: 'USD',
        distributorUrl: 'http://distributor.url',
        erpSystem: 'ERP1',
        pricingEnabled: true,
        pricingErpCode: 'PRC123',
        pricingSource: 'Source1',
      } as PricingConfiguration,
    } as DistributorErpRegistration;

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ErpRegistrationService,
        { provide: ERP_REGISTRATION_BASE_URI, useFactory: () => 'http://erp-registration' },
        { provide: ENVIRONMENT_TYPE, useFactory: () => 'test' },
      ],
    });
  });

  it('should be created', () => {
    const erpRegistrationService = TestBed.inject(ErpRegistrationService);
    expect(erpRegistrationService).toBeTruthy();
  });

  it('should get information about distributorErpRegistration', () => {
    const erpRegistrationURI = TestBed.inject(ERP_REGISTRATION_BASE_URI);
    const httpTestingController = TestBed.inject(HttpTestingController);
    const subject = TestBed.inject(ErpRegistrationService);
    const results = [];

    subject.getDistributorErpRegistration('1').subscribe((result) => results.push(result));

    const request = httpTestingController.expectOne(`${erpRegistrationURI}/DistributorErpRegistrations/1`);
    request.flush(mockDistributorErpRegistration);

    expect(results[0]).toEqual(mockDistributorErpRegistration);
    expect(request.request.method).toEqual('GET');
    expect(request.request.url).toEqual(`${erpRegistrationURI}/DistributorErpRegistrations/1`);
  });
});
