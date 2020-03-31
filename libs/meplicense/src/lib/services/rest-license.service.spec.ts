import { MepLicenseConfigService } from './../config/MepLicenseConfigService';
import { TestBed, inject } from '@angular/core/testing';
import { RestLicenseService } from './rest-license.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { MepLicenseConfig } from '../config/MepLicenseConfig';
import { HttpClient } from '@angular/common/http';


describe('RestLicenseService', () => {

  const configStub: MepLicenseConfig = <any>{
    get licenseURIv2() {
      return '';
    },
    get productSKUs() {
      return [{ sku: 'SUB-TRUEST-12M', product: 'TRUEST' }, { sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET' }];
    },
    get trialproductSKUs() {
      return [{ sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST' }, { sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' }];
    }
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        RestLicenseService,
        {
          provide: MepLicenseConfigService, useFactory: () => configStub
        }]
    }
    );
  });

  it('should be created', inject([RestLicenseService], (service: RestLicenseService) => {
    expect(service).toBeTruthy();
  }));

  describe('addCustomerClaim', () => {
    it('should add customer claim', () => {
      const subject = TestBed.get(RestLicenseService);
      spyOn(subject, 'addCustomerClaim').and.returnValue(of());
      subject.addCustomerClaim('123', '456').subscribe();
      expect(subject.addCustomerClaim).toHaveBeenCalled();
    });
  });

  describe('getCustomers', () => {
    it('should get customers', () => {
      const restService: RestLicenseService = TestBed.get(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      restService.getCustomers().subscribe();

      const testRequest = httpTestingController.expectOne(configStub.licenseURIv2 + `/customer/activations?${restService.queryString}`);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(configStub.licenseURIv2 + `/customer/activations?${restService.queryString}`);
    });
  });

  it('should populate queryString', () => {
    const restService: RestLicenseService = TestBed.get(RestLicenseService);

    const query = `sku=${configStub.productSKUs[0].sku}&sku=${configStub.productSKUs[1].sku}&trialSku=${configStub.trialproductSKUs[0].sku}&trialSku=${configStub.trialproductSKUs[1].sku}`;

    expect(restService.queryString).toBeDefined();
    expect(restService.queryString).toEqual(query.toString());
  });

  // https://www.saninnsalas.com/spyon-service-method-called-in-the-constructor/
  it('should call buildQuery in the constructor ', () => {
    const httpClient: HttpClient = TestBed.get(HttpClient);
    spyOn(RestLicenseService.prototype,'buildQuery');

    const restService = new RestLicenseService(configStub,httpClient);

    expect(restService.buildQuery).toHaveBeenCalledTimes(2);
  });

  describe('requestTrial', () => {
    it('should create trial by calling license service with the trial sku', () => {
      const restService: RestLicenseService = TestBed.get(RestLicenseService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      restService.requestTrial().subscribe();

      const testRequest = httpTestingController.expectOne(configStub.licenseURIv2 + '/license/createtrial');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(configStub.licenseURIv2 + '/license/createtrial');
      expect(testRequest.request.body).toEqual({trialSku: configStub.trialproductSKUs[0].sku});
    });
  });
});
