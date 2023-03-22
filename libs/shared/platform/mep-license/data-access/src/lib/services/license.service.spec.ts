import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Customer, License, LicenseType, LicenseV4Using, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { MepLicenseConfig } from '../config/mep-license.config';
import { LicenseService } from './license.service';

describe('LicenseService', () => {
  const configStub: MepLicenseConfig = <any>{
    get licenseURI() {
      return 'https://test-license/v3';
    },
    get licenseURIv4() {
      return 'https://test-license/v4';
    },
    get features() {
      return [{ coreFeature: 'TEST-CORE-FEATURE', licenseType: LicenseType.EmsNamed }];
    },
    useLicenseV4: undefined,
  };
  const logsFacadeStub: LogsFacade = <any>{
    get allLogs$() {
      return;
    },
    loadUserLogs() { },
    saveLog(op, msg) { },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        LicenseService,
        {
          provide: MepLicenseConfig,
          useFactory: () => configStub,
        },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
      ],
    });
  });

  it('should be created', inject([LicenseService], (service: LicenseService) => {
    expect(service).toBeTruthy();
  }));

  describe('getCustomers', () => {
    [
      {
        useLicenseV4: LicenseV4Using.Always,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.Always,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.On,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.On,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: LicenseV4Using.Off,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: LicenseV4Using.Off,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: undefined,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
    ].forEach(
      (testInput: {
        useLicenseV4: LicenseV4Using;
        isEmsV4FeatureFlag: boolean;
        licenseURI: string;
        licenseVersion: string;
      }) => {
        it(`should get customers by giving core feature and license type from License ${testInput.licenseVersion}`, () => {
          const config = TestBed.inject(MepLicenseConfig);
          config.useLicenseV4 = testInput.useLicenseV4;
          const service: LicenseService = TestBed.inject(LicenseService);
          const mapCustomerResponseToCustomerModelSpy = spyOn(service, 'mapCustomerResponseToCustomerModel');

          const feature = { coreFeature: 'TEST-CORE-FEATURE', licenseType: LicenseType.EmsNamed };
          service.getCustomerData(feature, testInput.isEmsV4FeatureFlag).subscribe();

          const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
          const testRequest = httpTestingController.expectOne(
            testInput.licenseURI +
            `/account?feature=${configStub.features[0].coreFeature}&licenseType=${configStub.features[0].licenseType}`
          );
          testRequest.flush([<any>{accountId: '112'}]);
          expect(testRequest.request.method).toEqual('GET');
          expect(testRequest.request.url).toEqual(
            testInput.licenseURI +
            `/account?feature=${configStub.features[0].coreFeature}&licenseType=${configStub.features[0].licenseType}`
          );
          expect(mapCustomerResponseToCustomerModelSpy).toHaveBeenCalledTimes(1);
        });
      }
    );

    it('should return list of customers', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const customers = [
        { id: 123, name: 'test', accountId: 'test', feature: 'FEA-MEP-CORE' },
        { id: 124, name: 'test-1', accountId: 'test-1', feature: 'FEA-MEP-POOL' },
      ];

      const spy = spyOn(service as any, 'getCustomerData').and.returnValue(of(customers));

      spyOn(service as any, 'getCustomers').and.callThrough();
      service.getCustomers(true).subscribe((data) => {
        expect(data.length).toEqual(2);
      });
    });

    it('should return empty list of customers, when there is no license', () => {
      const service: LicenseService = TestBed.inject(LicenseService);
      const customers = [
        { id: 123, name: 'test', accountId: 'test' },
        { id: 124, name: 'test-1', accountId: 'test-1' },
      ];

      let spy = spyOn(service as any, 'getCustomerData').and.returnValue(throwError('error'));

      spyOn(service as any, 'getCustomers').and.callThrough();
      service.getCustomers(true).subscribe((data) => {
        expect(data.length).toEqual(0);
      });
    });
  });

  describe('saveCustomer', () => {
    [
      {
        useLicenseV4: LicenseV4Using.Always,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.Always,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.On,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.On,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: LicenseV4Using.Off,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: LicenseV4Using.Off,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: undefined,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
    ].forEach(
      (testInput: {
        useLicenseV4: LicenseV4Using;
        isEmsV4FeatureFlag: boolean;
        licenseURI: string;
        licenseVersion: string;
      }) => {
        it(`should checkout a license by calling License ${testInput.licenseVersion}`, () => {
          const config = TestBed.inject(MepLicenseConfig);
          config.useLicenseV4 = testInput.useLicenseV4;
          const service: LicenseService = TestBed.inject(LicenseService);
          const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

          const license: License = {
            licenseType: LicenseType.EmsNamed,
            customerId: 'CUSTOMER-1',
            feature: 'TEST-CORE-FEATURE',
            userId: '',
            email: '',
          };
          const mapLicenseToTrimbleLicenseSpy = spyOn(service, 'mapLicenseToTrimbleLicense');

          service.checkoutLicense(license, testInput.isEmsV4FeatureFlag).subscribe();

          const testRequest = httpTestingController.expectOne(testInput.licenseURI + `/license`);
          testRequest.flush(<any>{});
          expect(testRequest.request.method).toEqual('POST');
          expect(testRequest.request.url).toEqual(testInput.licenseURI + `/license`);
          expect(testRequest.request.body).toEqual(license);
          expect(mapLicenseToTrimbleLicenseSpy).toHaveBeenCalledTimes(1);
        });
      });

      [
        LicenseType.EmsNamed,
        LicenseType.EmsPooled,
      ].forEach(
        (licenseType: LicenseType) => {
          it(`should checkout a license by calling License with set licenseType ${licenseType}`, () => {
            const config = TestBed.inject(MepLicenseConfig);
            config.useLicenseV4 = LicenseV4Using.On;
            const service: LicenseService = TestBed.inject(LicenseService);
            const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
            const date = new Date();

            const license: License = {
              licenseType: licenseType,
              customerId: 'CUSTOMER-1',
              feature: 'TEST-CORE-FEATURE',
              userId: '',
              email: '',
            };

            const responseLicense: TrimbleLicense = {
              id: 'test',
              accountName: 'test',
              features: [],
              accountId: 'test',
              uuid: 'test',
              expires: date,
              productSku: '',
            };

            const emissions = [];
            service.checkoutLicense(license, true).subscribe((license) => {
              emissions.push(license);
            });
            const testRequest = httpTestingController.expectOne(configStub.licenseURIv4 + `/license`);
            testRequest.flush(responseLicense);
            expect(emissions[0].licenseType).toEqual(licenseType);
          });
        }
      );
  });

  describe('renewLicense', () => {
    [
      {
        useLicenseV4: LicenseV4Using.Always,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.Always,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.On,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.On,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: LicenseV4Using.Off,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: LicenseV4Using.Off,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: undefined,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
    ].forEach(
      (testInput: {
        useLicenseV4: LicenseV4Using;
        isEmsV4FeatureFlag: boolean;
        licenseURI: string;
        licenseVersion: string;
      }) => {
        it(`should renew license by calling License ${testInput.licenseVersion}`, () => {
          const config = TestBed.inject(MepLicenseConfig);
          config.useLicenseV4 = testInput.useLicenseV4;
          const service: LicenseService = TestBed.inject(LicenseService);
          const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
          const licenseId = 'test';

          service.renewLicense(licenseId, testInput.isEmsV4FeatureFlag).subscribe();

          const testRequest = httpTestingController.expectOne(testInput.licenseURI + `/license/renew`);
          expect(testRequest.request.method).toEqual('PUT');
          expect(testRequest.request.url).toEqual(testInput.licenseURI + `/license/renew`);
          expect(testRequest.request.body).toEqual({ licenseId });
        });
      });
  });

  describe('deleteLicense', () => {
    [
      {
        useLicenseV4: LicenseV4Using.Always,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.Always,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.On,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURIv4,
        licenseVersion: 'V4',
      },
      {
        useLicenseV4: LicenseV4Using.On,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: LicenseV4Using.Off,
        isEmsV4FeatureFlag: true,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: LicenseV4Using.Off,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
      {
        useLicenseV4: undefined,
        isEmsV4FeatureFlag: false,
        licenseURI: configStub.licenseURI,
        licenseVersion: 'V3',
      },
    ].forEach(
      (testInput: {
        useLicenseV4: LicenseV4Using;
        isEmsV4FeatureFlag: boolean;
        licenseURI: string;
        licenseVersion: string;
      }) => {
        it(`should delete license by calling License ${testInput.licenseVersion}`, () => {
          const config = TestBed.inject(MepLicenseConfig);
          config.useLicenseV4 = testInput.useLicenseV4;
          const service: LicenseService = TestBed.inject(LicenseService);
          const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
          const licenseId = 'test';

          service.deleteLicense(licenseId, testInput.isEmsV4FeatureFlag).subscribe();

          const testRequest = httpTestingController.expectOne(testInput.licenseURI + `/license/` + licenseId);
          expect(testRequest.request.method).toEqual('DELETE');
          expect(testRequest.request.url).toEqual(testInput.licenseURI + `/license/` + licenseId);
        });
      });
  });

  it('mapCustomerResponseToCustomerModel should map corectly to the model', () => {
    const service: LicenseService = TestBed.inject(LicenseService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const coreFeature: any = { coreFeature: 'feature' };
    const customerResponse: any = {
      id: '123456',
      name: 'test',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsNamed,
      sku: 'ems',
    };
    const expectedCustomer: Customer = {
      accountId: '123456',
      accountName: 'test',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsNamed,
      sku: 'ems',
      feature: 'feature',
      expiration: null,
      uuid: null,
    };

    const result = service.mapCustomerResponseToCustomerModel(customerResponse, coreFeature);

    expect(result).toEqual(expectedCustomer);
  });

  it('mapLicenseToTrimbleLicense should map correctly to the model', () => {
    const service: LicenseService = TestBed.inject(LicenseService);
    const date = new Date();
    const responseLicense: any = {
      id: 'test',
      accountName: 'test',
      features: [],
      accountId: 'test',
      Uuid: 'test',
      mepLicenseExpiry: date,
      productSku: '',
    };
    const testLicense: TrimbleLicense = {
      id: 'test',
      accountName: 'test',
      features: [],
      accountId: 'test',
      uuid: 'test',
      expires: date,
      productSku: '',
    };

    const result = service.mapLicenseToTrimbleLicense(responseLicense);

    expect(result).toEqual(testLicense);
  });
});
