import { Discriminator } from '@hcworkspace/adminpicklist';
import { LicenseFacade, SystemSetupViewModel, PickListSetupViewModel } from '@hcworkspace/persist';
import { PersistConfig } from '@hcworkspace/persist';
import { TestBed } from '@angular/core/testing';

import { ItemService } from './item.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';

const config: PersistConfig = <any>{};

let logsFacade: LogsFacade = <any>{
  saveLog() {}
};

let licenseFacadeStub: LicenseFacade = <any>{
  isUkLicenseFlag$: of()
};

describe('ItemService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        ItemService,
        { provide: PersistConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: LicenseFacade, useValue: licenseFacadeStub}
      ]
    });
  });

  describe('getEstimateSystemSetup()', () => {
    it('should call getEstimateSystemSetup() and httpClient get with correct URL and UK discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(true);
      const discriminator = Discriminator.UK;
      config.estimateURI = 'https://dev-estimateserviceTest';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetup().subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234UK",
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/system/systemsetup/' + discriminator + '?api-version=2.0');
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.estimateURI + '/system/systemsetup/' + discriminator + '?api-version=2.0');
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct URL and US discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      const discriminator = Discriminator.US;
      config.estimateURI = 'https://dev-estimateserviceTest';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetup().subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234US",
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/system/systemsetup/' + discriminator + '?api-version=2.0');
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.estimateURI + '/system/systemsetup/' + discriminator + '?api-version=2.0');
    });

    it('should catchError when the httpClient get throws an error for getEstimateSystemSetup()', () => {
      const service: ItemService = TestBed.get(ItemService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      config.estimateURI = 'https://dev-estimateserviceTest';

      const estimateRequestUri = config.estimateURI + '/system/systemsetup/' + Discriminator.US + '?api-version=2.0';

      service.getEstimateSystemSetup().subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get estimate system setup, context is tenant failed: ${expectedError}`, 'error');
    });
  });

  describe('getEstimateSystemSetupForEstimate(id: string)', () => {
    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and UK discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234UK";
      const discriminator = Discriminator.UK;
      licenseFacade.isUkLicenseFlag$ = of(true);
      config.estimateURI = 'https://dev-estimateserviceTest';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetupForEstimate(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/system/systemsetup/' + id + '/' + discriminator + '?api-version=2.0');
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.estimateURI + '/system/systemsetup/' + id + '/' + discriminator + '?api-version=2.0');
    });

    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and US discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234US";
      const discriminator = Discriminator.US;
      licenseFacade.isUkLicenseFlag$ = of(false);
      config.estimateURI = 'https://dev-estimateserviceTest';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetupForEstimate(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/system/systemsetup/' + id + '/' + discriminator + '?api-version=2.0');
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.estimateURI + '/system/systemsetup/' + id + '/' + discriminator + '?api-version=2.0');
    });

    it('should catchError when the httpClient get throws an error for getEstimateSystemSetupForEstimate()', () => {
      const service: ItemService = TestBed.get(ItemService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      config.estimateURI = 'https://dev-estimateserviceTest';

      const id = '1234'
      const estimateRequestUri = config.estimateURI + '/system/systemsetup/' + id + '/' +  Discriminator.US + '?api-version=2.0';

      service.getEstimateSystemSetupForEstimate(id).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get estimate system setup, context is estimate failed: ${expectedError}`, 'error');
    });
  });

  describe('getEstimateTenantSetup(id: string)', () => {
    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and UK discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234UK";
      const discriminator = Discriminator.UK;
      licenseFacade.isUkLicenseFlag$ = of(true);
      config.estimateURI = 'https://dev-estimateserviceTest';

      let data: PickListSetupViewModel[];
      service.getEstimateTenantSetup(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/picklist/estimatelist/' + id + '/' + discriminator + '?api-version=2.0');
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.estimateURI + '/picklist/estimatelist/' + id + '/' + discriminator + '?api-version=2.0');
    });

    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and US discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234US";
      const discriminator = Discriminator.US;
      licenseFacade.isUkLicenseFlag$ = of(false);
      config.estimateURI = 'https://dev-estimateserviceTest';

      let data: PickListSetupViewModel[];
      service.getEstimateTenantSetup(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.estimateURI + '/picklist/estimatelist/' + id + '/' + discriminator + '?api-version=2.0');
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.estimateURI + '/picklist/estimatelist/' + id + '/' + discriminator + '?api-version=2.0');
    });

    it('should catchError when the httpClient get throws an error for getEstimateTenantSetup()', () => {
      const service: ItemService = TestBed.get(ItemService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      config.estimateURI = 'https://dev-estimateserviceTest';

      const id = '1234'
      const estimateRequestUri = config.estimateURI + '/picklist/estimatelist/' + id + '/' +  Discriminator.US + '?api-version=2.0';

      service.getEstimateTenantSetup(id).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get estimate tenant picklist setup, context is tenant failed: ${expectedError}`, 'error');
    });
  });

  describe('saveEstimateSystemSetup()', () => {
    it('should call saveEstimateSystemSetup() and httpClient post with correct URL and set the UK discriminator for system object.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(true);
      config.estimateURI = 'https://dev-estimateserviceTest';

      let data: SystemSetupViewModel[];
      let system = <any>{discriminator: Discriminator.US};
      service.saveEstimateSystemSetup(system).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234UK",
        discriminator: Discriminator.UK
      }];

      const testRequest = httpTestingController.expectOne(config.estimateURI  + '/system/systemsetup', system);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(system.discriminator).toBe(Discriminator.UK);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.estimateURI  + '/system/systemsetup', system);
    });

    it('should call saveEstimateSystemSetup() and httpClient post with correct URL and set the US discriminator for system object.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      config.estimateURI = 'https://dev-estimateserviceTest';

      let data: SystemSetupViewModel[];
      let system = <any>{discriminator: Discriminator.UK};
      service.saveEstimateSystemSetup(system).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234UK",
        discriminator: Discriminator.US
      }];

      const testRequest = httpTestingController.expectOne(config.estimateURI  + '/system/systemsetup', system);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(system.discriminator).toBe(Discriminator.US);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.estimateURI  + '/system/systemsetup', system);
    });

    it('should catchError when the httpClient post throws an error for saveEstimateSystemSetup()', () => {
      const service: ItemService = TestBed.get(ItemService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      config.estimateURI = 'https://dev-estimateserviceTest';

      const estimateRequestUri = config.estimateURI  + '/system/systemsetup';

      service.saveEstimateSystemSetup(<any>{}).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri, <any>{});

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`save estimate systems setup failed: ${expectedError}`, 'error');
    });
  });
});
