import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import {
  Discriminator,
  DiscriminatorIndustry
} from '@hcworkspace/data-models/estimate-models';
import { PicklistDataAccessConfig } from '../config/picklist.config';
import { PicklistService } from './picklist.service';
import { LicenseFacade } from '@hcworkspace/persist';
import { SystemSetupViewModel } from '../models/system-setup-view.model';
import { PickListSetupViewModel } from '../models/picklist-setup-view.model';
import { SeedSystemPayload } from '../models/seed-system-payload.model';
import { FlatSystemsView } from '../models/flat-systems-view.model';
import { ContextSetting } from '../models/context-setting.model';

const config: PicklistDataAccessConfig = <any>{};

const logsFacade: LogsFacade = <any>{
  saveLog() {}
};

const licenseFacadeStub: LicenseFacade = <any>{
  isCHLicenseFlag$: of(),
  isUkLicenseFlag$: of(),
  featureIndustrySetting$: of(false)
};

describe('PicklistService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        PicklistService,
        { provide: PicklistDataAccessConfig, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: LicenseFacade, useValue: licenseFacadeStub }
      ]
    });
  });

  describe('getEstimateSystemSetup()', () => {
    it('should call getEstimateSystemSetup() and httpClient get with correct URL and UK discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const discriminator = Discriminator.UK;
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      picklistService.getEstimateSystemSetup().subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: '1234UK',
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + discriminator);
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct URL and US discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const discriminator = Discriminator.US;
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      picklistService.getEstimateSystemSetup().subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: '1234US',
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + discriminator);
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct industry URL and US discriminator with industry feature flag.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      licenseFacade.featureIndustrySetting$ = of(true);

      const discriminator = Discriminator.US;
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      picklistService.getEstimateSystemSetup().subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: '1234US',
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/systemsetupindustry/' + discriminator + '/Mechanical'
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.systemURI + '/systemsetupindustry/' + discriminator + '/Mechanical'
      );
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct URL and CH discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const discriminator = Discriminator.CH;
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      picklistService.getEstimateSystemSetup().subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: '1234CH',
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup/' + discriminator);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + discriminator);
    });

    it('should catchError when the httpClient get throws an error for getEstimateSystemSetup()', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      const estimateRequestUri = config.systemURI + '/systemsetup/' + Discriminator.US;

      picklistService.getEstimateSystemSetup().subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(
        `get estimate system setup, context is tenant failed: ${expectedError}`,
        'error'
      );
    });
  });

  describe('getEstimateSystemSetupForEstimate(id: string)', () => {
    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and UK discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = '1234UK';
      const discriminator = Discriminator.UK;
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      picklistService.getEstimateSystemSetupForEstimate(id).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/systemsetup/' + id + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
    });

    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and US discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = '1234US';
      const discriminator = Discriminator.US;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      picklistService.getEstimateSystemSetupForEstimate(id).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/systemsetup/' + id + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
    });

    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and CH discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = '1234CH';
      const discriminator = Discriminator.CH;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      picklistService.getEstimateSystemSetupForEstimate(id).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/systemsetup/' + id + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup/' + id + '/' + discriminator);
    });

    it('should catchError when the httpClient get throws an error for getEstimateSystemSetupForEstimate()', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      const id = '1234';
      const estimateRequestUri = config.systemURI + '/systemsetup/' + id + '/' + Discriminator.US;

      picklistService.getEstimateSystemSetupForEstimate(id).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(
        `get estimate system setup, context is estimate failed: ${expectedError}`,
        'error'
      );
    });
  });

  describe('getEstimateTenantSetup(id: string)', () => {
    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and UK discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = '1234UK';
      const discriminator = Discriminator.UK;
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      picklistService.getEstimateTenantSetup(id).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        config.picklistURI + '/estimatelist/' + id + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
    });

    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and US discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = '1234US';
      const discriminator = Discriminator.US;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      picklistService.getEstimateTenantSetup(id).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        config.picklistURI + '/estimatelist/' + id + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
    });

    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and CH discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = '1234CH';
      const discriminator = Discriminator.CH;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      picklistService.getEstimateTenantSetup(id).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        config.picklistURI + '/estimatelist/' + id + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/estimatelist/' + id + '/' + discriminator);
    });

    it('should call getEstimateTenantSetup(id, industry) and httpClient get with correct URL and US discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const id = '1234US';
      const discriminator = Discriminator.US;
      const industry = DiscriminatorIndustry.Electrical;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      picklistService.getEstimateTenantSetup(id, DiscriminatorIndustry.Electrical).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        config.picklistURI + '/estimatelist/' + id + '/' + discriminator + '/' + industry
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.picklistURI + '/estimatelist/' + id + '/' + discriminator + '/' + industry
      );
    });

    it('should catchError when the httpClient get throws an error for getEstimateTenantSetup()', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      const id = '1234';
      const estimateRequestUri = config.picklistURI + '/estimatelist/' + id + '/' + Discriminator.US;

      picklistService.getEstimateTenantSetup(id).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(
        `get estimate tenant picklist setup, context is tenant failed: ${expectedError}`,
        'error'
      );
    });
  });

  describe('saveEstimateSystemSetup()', () => {
    it('should call saveEstimateSystemSetup() and httpClient post with correct URL and set the UK discriminator for system object.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      const system = <any>{ discriminator: Discriminator.US };
      picklistService.saveEstimateSystemSetup(system).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: '1234UK',
          discriminator: Discriminator.UK
        }
      ];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup', system);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(system.discriminator).toBe(Discriminator.UK);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup', system);
    });

    it('should call saveEstimateSystemSetup() and httpClient post with correct URL and set the US discriminator for system object.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      const system = <any>{ discriminator: Discriminator.UK };
      picklistService.saveEstimateSystemSetup(system).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: '1234UK',
          discriminator: Discriminator.US
        }
      ];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup', system);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(system.discriminator).toBe(Discriminator.US);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup', system);
    });

    it('should call saveEstimateSystemSetup() and httpClient post with correct URL and set the CH discriminator for system object.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      const system = <any>{ discriminator: Discriminator.US };
      picklistService.saveEstimateSystemSetup(system).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: '1234CH',
          discriminator: Discriminator.CH
        }
      ];

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetup', system);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(system.discriminator).toBe(Discriminator.CH);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetup', system);
    });

    it('should catchError when the httpClient post throws an error for saveEstimateSystemSetup()', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      const estimateRequestUri = config.systemURI + '/systemsetup';

      picklistService.saveEstimateSystemSetup(<any>{}).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri, <any>{});

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`save estimate systems setup failed: ${expectedError}`, 'error');
    });
  });

  describe('discardDirtyPicklists', () => {
    it('should call discardDirtyPicklists and httpClient get with correct URL and UK discriminator.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.UK;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      picklistService.publishPicklists(discriminator).subscribe(result => (data = result));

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
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.US;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      picklistService.publishPicklists(discriminator).subscribe(result => (data = result));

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
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.CH;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      picklistService.publishPicklists(discriminator).subscribe(result => (data = result));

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
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';
      const estimateRequestUri = config.systemURI + '/publishseed/' + Discriminator.US;
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.publishPicklists(Discriminator.US).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`publishPicklists failed: ${expectedError}`, 'error');
    });
  });

  describe('publishPicklists', () => {
    it('should call publishPicklists and httpClient get with correct URL, UK discriminator and ContextSetting.Seed.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.UK;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      picklistService.discardDirtyPicklists(ContextSetting.Seed, discriminator).subscribe(result => (data = result));

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator
      );
    });

    it('should call publishPicklists and httpClient get with correct URL, US discriminator and ContextSetting.Seed.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.US;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      picklistService.discardDirtyPicklists(ContextSetting.Seed, discriminator).subscribe(result => (data = result));

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator
      );
    });

    it('should call publishPicklists and httpClient get with correct URL, CH discriminator and ContextSetting.Seed.', () => {
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const discriminator = Discriminator.CH;
      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: SeedSystemPayload;
      picklistService.discardDirtyPicklists(ContextSetting.Seed, discriminator).subscribe(result => (data = result));

      const resultToReturn = <any>{
        systems: [],
        picklists: []
      };

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator
      );
      testRequest.flush(resultToReturn);

      expect(data).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + discriminator
      );
    });

    it('should catchError when the httpClient get throws an error for publishPicklists()', () => {
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.systemURI = 'https://dev-estimateserviceTest/picklist/v2';
      const estimateRequestUri = config.systemURI + '/discarddirty/' + ContextSetting.Seed + '/' + Discriminator.US;
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.discardDirtyPicklists(ContextSetting.Seed, Discriminator.US).subscribe();

      const testRequest = httpTestingController.expectOne(estimateRequestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(estimateRequestUri);

      const expectedError = `Http failure response for ${estimateRequestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`discardDirtyPicklists failed: ${expectedError}`, 'error');
    });
  });

  describe('getFlatSystems()', () => {
    it('should call getFlatSystems() and httpClient get with correct URL and UK discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId = 'estimateId';
      const discriminator = Discriminator.UK;
      config.systemURI = 'https://systems';

      const result = picklistService.getFlatSystems(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
    });

    it('should call getFlatSystems() and httpClient get with correct URL and US discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId = 'estimateId';
      const discriminator = Discriminator.US;
      config.systemURI = 'https://systems';

      const result = picklistService.getFlatSystems(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
    });

    it('should call getFlatSystems() and httpClient get with correct URL and CH discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId = 'estimateId';
      const discriminator = Discriminator.CH;
      config.systemURI = 'https://systems';

      const result = picklistService.getFlatSystems(estimateId);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
    });

    it('should return an observable that emits the result for UK discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId = 'estimateId';
      const discriminator = Discriminator.UK;
      config.systemURI = 'https://systems';

      let resultSystems: FlatSystemsView[];
      const result = picklistService.getFlatSystems(estimateId);
      expect(result).toBeTruthy();
      result.subscribe(result => (resultSystems = result));

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
      const expected: FlatSystemsView[] = [<any>{ id: '1234' }];
      testRequest.flush(expected);

      expect(resultSystems).toEqual(expected);
    });

    it('should return an observable that emits the result for US discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId = 'estimateId';
      const discriminator = Discriminator.US;
      config.systemURI = 'https://systems';

      let resultSystems: FlatSystemsView[];
      const result = picklistService.getFlatSystems(estimateId);
      expect(result).toBeTruthy();
      result.subscribe(result => (resultSystems = result));

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
      const expected: FlatSystemsView[] = [<any>{ id: '1234' }];
      testRequest.flush(expected);

      expect(resultSystems).toEqual(expected);
    });

    it('should return an observable that emits the result for CH discriminator.', () => {
      const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const picklistService: PicklistService = TestBed.get(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const estimateId = 'estimateId';
      const discriminator = Discriminator.CH;
      config.systemURI = 'https://systems';

      let resultSystems: FlatSystemsView[];
      const result = picklistService.getFlatSystems(estimateId);
      expect(result).toBeTruthy();
      result.subscribe(result => (resultSystems = result));

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/listflattenedsystems/' + estimateId + '/' + discriminator
      );
      const expected: FlatSystemsView[] = [<any>{ id: '1234' }];
      testRequest.flush(expected);

      expect(resultSystems).toEqual(expected);
    });
  });
});
