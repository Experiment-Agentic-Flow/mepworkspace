import { LicenseConfigService } from '../config/LicenseConfigService';
import { TestBed, inject } from '@angular/core/testing';
import { LicenseService } from './license.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Store } from '@ngrx/store';
import { LicenseConfig } from '../config/LicenseConfig';

describe('TeklaLicenseService', () => {

  const configStub: LicenseConfig = <any>{
    get licenseURIv2() {
      return '';
    },
    get productSKUs() {
      return [{ sku: 'Twine', product: 'Twine' }, { sku: 'Twine', product: 'Twine' }];
    },
    get trialproductSKUs() {
      return [{ sku: 'Twine', product: 'Twine' }, { sku: 'Twine', product: 'Twine' }];
    },
    get licenseURI() {
      return 'https://licenseserviceTest';
    }
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        LicenseService,
        {
          provide: LicenseConfigService, useFactory: () => configStub
        }
      ]
    }
    );
  });

  it('should be created', inject([LicenseService], (service: LicenseService) => {
    expect(service).toBeTruthy();
  }));

  it('should call getCustomer and httpClient GET with correct URL', () => {
    const service: LicenseService = TestBed.get(LicenseService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    const results = [];

    service.getCustomer().subscribe(result => {
      results.push(result);
    });

    const resultToReturn = <any>{
      value: 'mock customer'
    };
    const testRequest = httpTestingController.expectOne(configStub.licenseURI  + '/account?feature=' + configStub.coreFeature + '&licenseType=' + configStub.licenseType);
    testRequest.flush(resultToReturn);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(resultToReturn);

    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(configStub.licenseURI  + '/account?feature=' + configStub.coreFeature + '&licenseType=' + configStub.licenseType);
  });

  it('should getCustomer catchError when the httpClient GET throws an error', () => {
    const service: LicenseService = TestBed.get(LicenseService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    const licenseUri =configStub.licenseURI  + '/account?feature=' + configStub.coreFeature + '&licenseType=' + configStub.licenseType;
    let errors = [];

    service.getCustomer().subscribe({
      error: result => {
        errors.push(result);
      }
    });

    const testRequest = httpTestingController.expectOne(licenseUri);

    const message = 'Server Error';
    const code: number = 500;
    testRequest.flush(null, { status: code, statusText: `${message}` });

    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(licenseUri);
    expect(errors.length).toEqual(1);
  });

  // it('should call addCustomerClaim and httpClient POST with correct URL', () => {
  //   const service: TeklaLicenseService = TestBed.get(TeklaLicenseService);
  //   const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

  //   const results = [];

  //   service.addCustomerClaim().subscribe(result => {
  //     results.push(result);
  //   });

  //   const testRequest = httpTestingController.expectOne(configStub.licenseURI + '/tekla/license/addclaim?sku=' + configStub.productSKUs[0].sku);

  //   expect(results).toBeDefined();

  //   expect(testRequest.request.method).toEqual('POST');
  //   expect(testRequest.request.url).toEqual(configStub.licenseURI + '/tekla/license/addclaim?sku=' + configStub.productSKUs[0].sku);
  // });

  // it('should addCustomerClaim catchError when the httpClient POST throws an error', () => {
  //   const service: TeklaLicenseService = TestBed.get(TeklaLicenseService);
  //   const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

  //   const licenseUri = configStub.licenseURI + '/tekla/license/addclaim?sku=' + configStub.productSKUs[0].sku;

  //   let errors = [];

  //   service.addCustomerClaim().subscribe({
  //     error: result => {
  //       errors.push(result);
  //     }
  //   });

  //   const testRequest = httpTestingController.expectOne(licenseUri);

  //   const message = 'Server Error';
  //   const code: number = 500;
  //   testRequest.flush(null, { status: code, statusText: `${message}` });

  //   expect(errors.length).toEqual(1);
  //   expect(testRequest.request.method).toEqual('POST');
  //   expect(testRequest.request.url).toEqual(licenseUri);
  // });

  it('should call activateLicense and httpClient GET with correct URL', () => {
    const service: LicenseService = TestBed.get(LicenseService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    const results = [];

    service.activateLicense('1','emaNamed').subscribe(result => {
      results.push(result);
    });

    const resultToReturn = <any>{
      value: 'mock customer'
    };

    const testRequest = httpTestingController.expectOne(configStub.licenseURI + '/License');
    testRequest.flush(resultToReturn);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(resultToReturn);

    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(configStub.licenseURI + '/License');
  });

  it('should activateLicense catchError when the httpClient GET throws an error', () => {
    const service: LicenseService = TestBed.get(LicenseService);
    const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

    const licenseUri = configStub.licenseURI + '/License';
    let errors = [];

    service.activateLicense('1','emsNamed').subscribe({
      error: result => {
        errors.push(result);
      }
    });

    const testRequest = httpTestingController.expectOne(licenseUri);

    const message = 'Server Error';
    const code: number = 500;
    testRequest.flush(null, { status: code, statusText: `${message}` });

    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(licenseUri);
    expect(errors.length).toEqual(1);
  });
});
