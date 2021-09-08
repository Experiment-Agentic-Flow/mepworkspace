import { TestBed, inject } from '@angular/core/testing';
import { RestLicenseService } from './rest-license.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { MepLicenseConfigService } from '../config/mep-license-config-service';
import { Customer } from '../models/customer.model';
import { MepLicenseConfig } from '../config/mep-license.config';

describe('RestLicenseService', () => {
  const configStub: MepLicenseConfig = <any>{
    get licenseURIv2() {
      return '';
    },
    get productSKUs() {
      return [{ sku: 'SUB-TRUEST-12M', product: 'TRUEST' }, { sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET' }];
    },
    get trialproductSKUs() {
      return [
        { sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST' },
        { sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' },
        //Negative case for buildQuery. Wont take this product as part of querystring.
        { product: 'TRIMMET1' }
      ];
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        RestLicenseService,
        {
          provide: MepLicenseConfigService,
          useFactory: () => configStub
        }
      ]
    });
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));

  describe('addCustomerClaim', () => {
    it('should add customer claim', () => {
      const subject = TestBed.inject(RestLicenseService);
      spyOn(subject, 'addCustomerClaim').and.returnValue(of());
      subject.addCustomerClaim('123', '456').subscribe();
      expect(subject.addCustomerClaim).toHaveBeenCalled();
    });
  });

  describe('getCustomers', () => {
    it('should get customers', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      restService.getCustomers().subscribe();

      const testRequest = httpTestingController.expectOne(
        configStub.licenseURIv2 + `/customer/activations?${restService.queryString}`
      );
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        configStub.licenseURIv2 + `/customer/activations?${restService.queryString}`
      );
    });
  });

  describe('saveCustomer', () => {
    it('should save customer', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let customerInfo = {
        accountId: 'testId',
        accountName: 'CustomerName',
        licenseState: 1,
        sku: 'sku',
        uuid: 'uuid'
      } as Customer;

      restService.saveCustomer(customerInfo).subscribe();

      const testRequest = httpTestingController.expectOne(configStub.licenseURI + `/customer`);
      expect(testRequest.request.method).toEqual('PUT');
      expect(testRequest.request.url).toEqual(configStub.licenseURI + `/customer`);
      expect(testRequest.request.body).toEqual(customerInfo);
    });
  });

  describe('getEntitlements', () => {
    it('should fetch Entitlements belongs to customerId', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const customerId = 'testCustomerId';

      restService.getEntitlements(customerId).subscribe();

      const query = `/customer/${customerId}/products`;
      const testRequest = httpTestingController.expectOne(configStub.licenseURI + query.toString());
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(configStub.licenseURI + query.toString());
    });
  });

  describe('getLicense', () => {
    it('should fetch license belongs to customerId and Sku combination', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const customerId = 'testCustomerId';
      const sku = 'testSku';

      restService.getLicense(customerId, sku).subscribe();

      const query = `/license/${customerId}/product/${sku}`;
      const testRequest = httpTestingController.expectOne(configStub.licenseURI + query.toString());
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(configStub.licenseURI + query.toString());
    });
  });

  describe('deleteUserCustomer', () => {
    it('should delete user associated customer', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const customerId = 'testCustomerId';
      const email = 'fake-user@mail.com';
      const adminEmail = 'fake-admin@mail.com';

      restService.deleteUserCustomer(customerId, email, adminEmail).subscribe();

      const query = `/customer/${customerId}/users/remove`;
      const testRequest = httpTestingController.expectOne(configStub.licenseURI + query.toString());
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(configStub.licenseURI + query.toString());
    });
  });

  describe('addCustomerClaim', () => {
    it('Add customer claim to customerId', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const customerId = 'testCustomerId';
      const sku = 'testSku';

      restService.addCustomerClaim(customerId, sku).subscribe();

      const query = `/customer/addclaim/${customerId}?sku=${sku}`;
      const testRequest = httpTestingController.expectOne(configStub.licenseURIv2 + query.toString());
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(configStub.licenseURIv2 + query.toString());
    });
  });

  describe('checkoutLicense', () => {
    it('Checkout license for the current user', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const sku = 'testSku';

      restService.checkoutLicense(sku).subscribe();

      const query = `/license/${sku}`;
      const testRequest = httpTestingController.expectOne(configStub.licenseURIv2 + query.toString());
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(configStub.licenseURIv2 + query.toString());
    });
  });

  describe('validateLicense', () => {
    it('Validate license currently associated with current user', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      restService.validateLicense().subscribe();

      const query = `/license/validate`;
      const testRequest = httpTestingController.expectOne(configStub.licenseURIv2 + query.toString());
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(configStub.licenseURIv2 + query.toString());
    });
  });

  it('should populate queryString', () => {
    const restService: RestLicenseService = TestBed.inject(RestLicenseService);

    const query = `sku=${configStub.productSKUs[0].sku}&sku=${configStub.productSKUs[1].sku}&trialSku=${configStub.trialproductSKUs[0].sku}&trialSku=${configStub.trialproductSKUs[1].sku}`;

    expect(restService.queryString).toBeDefined();
    expect(restService.queryString).toEqual(query.toString());
  });

  describe('requestTrial', () => {
    it('should create trial by calling license service with the trial sku', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      restService.requestTrial().subscribe();

      const testRequest = httpTestingController.expectOne(configStub.licenseURIv2 + '/license/createtrial');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(configStub.licenseURIv2 + '/license/createtrial');
      expect(testRequest.request.body).toEqual({ trialSku: configStub.trialproductSKUs[0].sku });
    });
  });

  describe('updateToken', () => {
    it('should make a request to force an update of the old token associated with the specified license', () => {
      const restService: RestLicenseService = TestBed.inject(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      restService.updateAccessToken('old-token', 'license-id').subscribe();

      const testRequest = httpTestingController.expectOne({
        url: configStub.licenseURIv2 + '/license/updateToken',
        method: 'PUT',
       });

      expect(testRequest.request.headers.get('x-licenseid')).toEqual('license-id');
      expect(testRequest.request.body).toEqual({ oldAccessToken: 'old-token' });
    });
  });
});
