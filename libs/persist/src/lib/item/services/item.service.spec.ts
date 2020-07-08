import { LicenseFacade, SystemSetupViewModel, PickListSetupViewModel } from '@hcworkspace/persist';
import { TestBed } from '@angular/core/testing';
import { ItemService } from './item.service';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { PersistConfig, Discriminator, SeedSystemPayload, ContextSetting, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

const config: PersistConfig = <any>{};

let logsFacade: LogsFacade = <any>{
  saveLog() {}
};

const licenseFacadeStub: LicenseFacade = <any>{
  isCHLicenseFlag$: of(),
  isUkLicenseFlag$: of(),
  featureIndustrySetting$: of(false)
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
      licenseFacade.isCHLicenseFlag$ = of(false);

      const discriminator = Discriminator.UK;
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetup().subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234UK",
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + discriminator);
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct URL and US discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const discriminator = Discriminator.US;
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetup().subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234US",
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + discriminator);
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct industry URL and US discriminator with industry feature flag.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureIndustrySetting$ = of(true);

      const discriminator = Discriminator.US;
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetup().subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234US",
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetupindustry/' + discriminator + '/Mechanical');
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetupindustry/' + discriminator + '/Mechanical');
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct URL and CH discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const discriminator = Discriminator.CH;
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetup().subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234CH",
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + discriminator);
    });

    it('should catchError when the httpClient get throws an error for getEstimateSystemSetup()', () => {
      const service: ItemService = TestBed.get(ItemService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      const estimateRequestUri = config.systemURI + '/systemsetup/' + Discriminator.US;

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
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetupForEstimate(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
    });

    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and US discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234US";
      const discriminator = Discriminator.US;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetupForEstimate(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
    });

    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and CH discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234CH";
      const discriminator = Discriminator.CH;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      service.getEstimateSystemSetupForEstimate(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
    });

    it('should catchError when the httpClient get throws an error for getEstimateSystemSetupForEstimate()', () => {
      const service: ItemService = TestBed.get(ItemService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      const id = '1234'
      const estimateRequestUri = config.systemURI + '/systemsetup/' + id + '/' +  Discriminator.US;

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
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      service.getEstimateTenantSetup(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
    });

    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and US discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234US";
      const discriminator = Discriminator.US;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      service.getEstimateTenantSetup(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
    });

    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and CH discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234CH";
      const discriminator = Discriminator.CH;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      service.getEstimateTenantSetup(id).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
    });

    it('should call getEstimateTenantSetup(id, industry) and httpClient get with correct URL and US discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = "1234US";
      const discriminator = Discriminator.US;
      const industry = DiscriminatorIndustry.Electrical;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      service.getEstimateTenantSetup(id, DiscriminatorIndustry.Electrical).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: id,
        discriminator: discriminator
      }];

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/estimatelist/' + id + '/' + discriminator + '/' + industry);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/estimatelist/' + id + '/' + discriminator + '/' + industry);
    });

    it('should catchError when the httpClient get throws an error for getEstimateTenantSetup()', () => {
      const service: ItemService = TestBed.get(ItemService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      const id = '1234'
      const estimateRequestUri = config.picklistURI + '/estimatelist/' + id + '/' +  Discriminator.US;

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
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      let system = <any>{discriminator: Discriminator.US};
      service.saveEstimateSystemSetup(system).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234UK",
        discriminator: Discriminator.UK
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI  + '/systemsetup', system);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(system.discriminator).toBe(Discriminator.UK);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.systemURI  + '/systemsetup', system);
    });

    it('should call saveEstimateSystemSetup() and httpClient post with correct URL and set the US discriminator for system object.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      let system = <any>{discriminator: Discriminator.UK};
      service.saveEstimateSystemSetup(system).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234UK",
        discriminator: Discriminator.US
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI  + '/systemsetup', system);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(system.discriminator).toBe(Discriminator.US);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.systemURI  + '/systemsetup', system);
    });

    it('should call saveEstimateSystemSetup() and httpClient post with correct URL and set the CH discriminator for system object.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      let system = <any>{discriminator: Discriminator.US};
      service.saveEstimateSystemSetup(system).subscribe(result => data = result);

      const resultToReturn = <any>[{
        id: "1234CH",
        discriminator: Discriminator.CH
      }];

      const testRequest = httpTestingController.expectOne(config.systemURI  + '/systemsetup', system);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(system.discriminator).toBe(Discriminator.CH);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.systemURI  + '/systemsetup', system);
    });

    it('should catchError when the httpClient post throws an error for saveEstimateSystemSetup()', () => {
      const service: ItemService = TestBed.get(ItemService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      const estimateRequestUri = config.systemURI  + '/systemsetup';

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

  describe('discardDirtyPicklists', () => {
    it('should call discardDirtyPicklists and httpClient get with correct URL and UK discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.UK;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      service.publishPicklists(discriminator).subscribe(result => data = result);

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(config.systemURI + '/publishseed/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/publishseed/' + discriminator);
    });

    it('should call discardDirtyPicklists and httpClient get with correct URL and US discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.US;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      service.publishPicklists(discriminator).subscribe(result => data = result);

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(config.systemURI + '/publishseed/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/publishseed/' + discriminator);
    });

    it('should call discardDirtyPicklists and httpClient get with correct URL and CH discriminator.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.CH;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      service.publishPicklists(discriminator).subscribe(result => data = result);

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(config.systemURI + '/publishseed/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/publishseed/' + discriminator);
    });

    it('should catchError when the httpClient get throws an error for discardDirtyPicklists()', () => {
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';
      const estimateRequestUri = config.systemURI + '/publishseed/' + Discriminator.US;
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      service.publishPicklists(Discriminator.US).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`publishPicklists failed: ${expectedError}`, 'error');
    });
  });

  describe('publishPicklists', () => {
    it('should call publishPicklists and httpClient get with correct URL, UK discriminator and ContextSetting.Seed.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.UK;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      service.discardDirtyPicklists(ContextSetting.Seed, discriminator).subscribe(result => data = result);

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator);
    });

    it('should call publishPicklists and httpClient get with correct URL, US discriminator and ContextSetting.Seed.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.US;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      service.discardDirtyPicklists(ContextSetting.Seed, discriminator).subscribe(result => data = result);

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator);
    });

    it('should call publishPicklists and httpClient get with correct URL, CH discriminator and ContextSetting.Seed.', () => {
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.CH;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      service.discardDirtyPicklists(ContextSetting.Seed, discriminator).subscribe(result => data = result);

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator);
    });

    it('should catchError when the httpClient get throws an error for publishPicklists()', () => {
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const service: ItemService = TestBed.get(ItemService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';
      const estimateRequestUri = config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + Discriminator.US;
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      service.discardDirtyPicklists(ContextSetting.Seed, Discriminator.US).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`discardDirtyPicklists failed: ${expectedError}`, 'error');
    });
  });
});
