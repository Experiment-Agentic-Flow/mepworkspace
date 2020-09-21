import { TestBed, tick, fakeAsync } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { PicklistDataAccessConfig } from '../config/picklist.config';
import { PicklistService } from './picklist.service';
import { LicenseFacade } from '@hcworkspace/persist';
import { SystemSetupViewModel } from '../models/system-setup-view.model';
import { PickListSetupViewModel } from '../models/picklist-setup-view.model';
import { SeedSystemPayload } from '../models/seed-system-payload.model';
import { FlatSystemsView } from '../models/flat-systems-view.model';
import { ContextSetting } from '../models/context-setting.model';
import { PricingViewModel } from '../models/pricing-view.model';
import { SystemViewModel } from '../models/system-view.model';
import { PickList } from '../models/picklist.model';
import { CustomSizeData } from '../models/custom-size-data.model';
import { CreateJobItemModel } from '../models/create-job-item.model';
import { CreateCustomBDItemModel } from '../models/customer-building-data-item.model';

describe('PicklistService', () => {
  const config: PicklistDataAccessConfig = <any>{};

  beforeEach(() => {
    const logsFacade: LogsFacade = <any>{
      saveLog() {}
    };
    const licenseFacadeStub: LicenseFacade = <any>{
      isCHLicenseFlag$: of(),
      isUkLicenseFlag$: of(),
      featureIndustrySetting$: of(false)
    };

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const discriminator = Discriminator.UK;
      const industry = 'Mechanical';
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      let data: SystemSetupViewModel[];
      picklistService.getEstimateSystemSetup().subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: '1234UK',
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(`${config.systemURI}/systemsetupindustry/${discriminator}/${industry}`);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.systemURI}/systemsetupindustry/${discriminator}/${industry}`);
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct URL and US discriminator.', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      const industry = 'Mechanical';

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

      const testRequest = httpTestingController.expectOne(`${config.systemURI}/systemsetupindustry/${discriminator}/${industry}`);
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.systemURI}/systemsetupindustry/${discriminator}/${industry}`);
    });

    it('should call getEstimateSystemSetup() and httpClient get with correct industry URL and US discriminator with industry feature flag.', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      //licenseFacade.featureIndustrySetting$ = of(true);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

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

      const testRequest = httpTestingController.expectOne(config.systemURI + '/systemsetupindustry/' + discriminator + '/Mechanical');
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/systemsetupindustry/' + discriminator + '/Mechanical');
    });

    it('should catchError when the httpClient get throws an error for getEstimateSystemSetup()', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      const estimateRequestUri = `${config.systemURI}/systemsetupindustry/${Discriminator.US}/Mechanical`;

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const id = '1234UK';
      const discriminator = Discriminator.UK;
      const industry = 'Mechanical';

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
          `${config.systemURI}/systemsetupindustry/${id}/${discriminator}/${industry}`
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.systemURI}/systemsetupindustry/${id}/${discriminator}/${industry}`);
    });

    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and US discriminator.', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const id = '1234US';
      const discriminator = Discriminator.US;
      const industry = 'Mechanical';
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
          `${config.systemURI}/systemsetupindustry/${id}/${discriminator}/${industry}`
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.systemURI}/systemsetupindustry/${id}/${discriminator}/${industry}`);
    });

    it('should call getEstimateSystemSetupForEstimate(id) and httpClient get with correct URL and CH discriminator and industry.', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const id = '1234CH';
      const discriminator = Discriminator.CH;
      const industry = 'Mechanical'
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
        `${config.systemURI}/systemsetupindustry/${id}/${discriminator}/${industry}`
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.systemURI}/systemsetupindustry/${id}/${discriminator}/${industry}`);
    });

    it('should check the request details while get estimate system setup for estimate industry flag on', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const id = '1234US';
      const discriminator = Discriminator.US;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      //licenseFacade.featureIndustrySetting$ = of(true);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      picklistService.getEstimateSystemSetupForEstimate(id, DiscriminatorIndustry.Electrical).subscribe();

      const testRequest = httpTestingController.expectOne(
        config.systemURI + '/systemsetupindustry/' + id + '/' + discriminator + '/' + DiscriminatorIndustry.Electrical
      );

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(
        config.systemURI + '/systemsetupindustry/' + id + '/' + discriminator + '/' + DiscriminatorIndustry.Electrical
      );
    });

    it('should catchError when the httpClient get throws an error for getEstimateSystemSetupForEstimate()', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.systemURI = 'https://dev-estimateserviceTest/system/v2';

      const id = '1234';
      const estimateRequestUri =`${config.systemURI}/systemsetupindustry/${id}/${Discriminator.US}/Mechanical`;

      picklistService.getEstimateSystemSetupForEstimate(id, DiscriminatorIndustry.Mechanical).subscribe();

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const id = '1234UK';
      const discriminator = Discriminator.UK;
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';
      const industry = DiscriminatorIndustry.Mechanical;
      let data: PickListSetupViewModel[];
      picklistService.getEstimateTenantSetup(id, industry).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        `${config.picklistURI}/estimatelist/${id}/${discriminator}/Mechanical`
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.picklistURI}/estimatelist/${id}/${discriminator}/Mechanical`);
    });

    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and US discriminator.', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      const industry = DiscriminatorIndustry.Mechanical;

      const id = '1234US';
      const discriminator = Discriminator.US;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      picklistService.getEstimateTenantSetup(id, industry).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
          `${config.picklistURI}/estimatelist/${id}/${discriminator}/Mechanical`
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.picklistURI}/estimatelist/${id}/${discriminator}/Mechanical`);
    });

    it('should call getEstimateTenantSetup(id) and httpClient get with correct URL and CH discriminator.', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const id = '1234CH';
      const discriminator = Discriminator.CH;
      const industry = DiscriminatorIndustry.Mechanical;
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      let data: PickListSetupViewModel[];
      picklistService.getEstimateTenantSetup(id, industry).subscribe(result => (data = result));

      const resultToReturn = <any>[
        {
          id: id,
          discriminator: discriminator
        }
      ];

      const testRequest = httpTestingController.expectOne(
        `${config.picklistURI}/estimatelist/${id}/${discriminator}/Mechanical`
      );
      testRequest.flush(resultToReturn);

      expect(data.length).toBe(1);
      expect(data[0]).toEqual(resultToReturn[0]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.picklistURI}/estimatelist/${id}/${discriminator}/Mechanical`);
    });

    it('should call getEstimateTenantSetup(id, industry) and httpClient get with correct URL and US discriminator.', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      const handleErrorSpy = spyOn(logsFacade, 'saveLog');
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);
      config.picklistURI = 'https://dev-estimateserviceTest/picklist/v2';

      const id = '1234';
      const estimateRequestUri = config.picklistURI + '/estimatelist/' + id + '/' + Discriminator.US + '/Mechanical';
      const industry = DiscriminatorIndustry.Mechanical;
      picklistService.getEstimateTenantSetup(id, industry).subscribe();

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(true);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(false);

      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.isUkLicenseFlag$ = of(false);
      licenseFacade.isCHLicenseFlag$ = of(true);

      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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

  describe('getFittingDetail', () => {
    it('should get fittingDetail for fitting entry id', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.consumerURI = 'https://consumers';

      picklistService.getFittingDetail('1').subscribe();

      const testRequest = httpTestingController.expectOne(config.consumerURI + '/fittingentryid/1');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.consumerURI + '/fittingentryid/1');
    });

    it('should catchError when an error occurs while get fitting detail', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.consumerURI = 'https://consumer';
      const requestUri = config.consumerURI + '/fittingentryid/1';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.getFittingDetail('1').subscribe();

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get fitting detail failed: ${expectedError}`, 'error');
    });
  });

  describe('getFittingPricing', () => {
    it('should apply delay to get fitting detail for building data item', fakeAsync(() => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);

      config.consumerURI = 'https://consumers';

      const emits = [];
      picklistService.getFittingPricing('1', 1, '1/4', '1').subscribe(result => emits.push(result));

      tick(10);

      expect(emits[0]).toEqual(<PricingViewModel>{ fittingId: '1', price: 0, labor: 0, itemSize: '1/4', key: 1 });
    }));
  });

  describe('getSystems', () => {
    it('should check the request details while getting seed systems', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.systemURI = 'https://systems';

      picklistService.getSystems('SEED').subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI + '/seed');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/seed');
    });

    it('should check the request details while getting tenant systems', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.systemURI = 'https://systems';

      picklistService.getSystems('TENANT').subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI + '/tenant');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI + '/tenant');
    });

    it('should catchError when an error occurs while get systems', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.systemURI = 'https://systems';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.getSystems('ALL').subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.systemURI);

      const expectedError = `Http failure response for ${config.systemURI}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get systems ALL failed: ${expectedError}`, 'error');
    });
  });

  describe('getManufacturers', () => {
    it('should check request details while getting manufacturers', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.consumerURI = 'https://consumers';

      picklistService.getManufacturers().subscribe();

      const testRequest = httpTestingController.expectOne(config.consumerURI + '/listallbdmanufacturer');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.consumerURI + '/listallbdmanufacturer');
    });

    it('should catchError when an error occurs while get manufacturers', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.consumerURI = 'https://consumer';
      const requestUri = config.consumerURI + '/listallbdmanufacturer';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.getManufacturers().subscribe();

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get manufacturer list failed: ${expectedError}`, 'error');
    });
  });

  describe('getSeedPicklists', () => {
    it('should check request details while getting seed picklists', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.picklistURI = 'https://picklists';

      picklistService.getSeedPicklists().subscribe();

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/seed');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/seed');
    });

    it('should catchError when an error occurs while get seed picklists', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.picklistURI = 'https://picklists';
      const requestUri = config.picklistURI + '/seed';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.getSeedPicklists().subscribe();

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get seed picklists failed: ${expectedError}`, 'error');
    });
  });

  describe('saveSeedSystems', () => {
    it('should check request details while save seed systems', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const systems = [<SystemViewModel>{ id: '1' }];

      config.systemURI = 'https://systems';

      picklistService.saveSeedSystems(systems).subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.systemURI);
      expect(testRequest.request.body).toEqual(systems);
    });

    it('should catchError when an error occurs while save seed systems', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const systems = [<SystemViewModel>{ id: '1' }];

      config.systemURI = 'https://systems';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.saveSeedSystems(systems).subscribe();

      const testRequest = httpTestingController.expectOne(config.systemURI);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.systemURI);

      const expectedError = `Http failure response for ${config.systemURI}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`save seeed systems failed: ${expectedError}`, 'error');
    });
  });

  describe('saveSeedPicklists', () => {
    it('should check request details while save seed picklists', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const picklists = [<PickList>{ id: '1' }];

      config.picklistURI = 'https://picklists';

      picklistService.saveSeedPicklists(picklists).subscribe();

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/seed');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/seed');
      expect(testRequest.request.body).toEqual(picklists);
    });

    it('should catchError when an error occurs while save seed picklists', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const picklists = [<PickList>{ id: '1' }];

      config.picklistURI = 'https://picklists';
      const requestUri = config.picklistURI + '/seed';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.saveSeedPicklists(picklists).subscribe();

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`save seeed picklists failed: ${expectedError}`, 'error');
    });
  });

  describe('addCustomsize', () => {
    it('should check request details while adding custom size', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const size = <CustomSizeData>{ itemId: '1' };

      config.picklistURI = 'https://picklists';

      picklistService.addCustomsize(size).subscribe();

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/addcustomsize');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/addcustomsize');
      expect(testRequest.request.body).toEqual(size);
    });

    it('should catchError when an error occurs while adding custom size', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const size = <CustomSizeData>{ itemId: '1' };

      config.picklistURI = 'https://picklists';
      const requestUri = config.picklistURI + '/addcustomsize';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.addCustomsize(size).subscribe();

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`add custom size failed: ${expectedError}`, 'error');
    });
  });

  describe('getPicklistParts', () => {
    it('should check request details while getting picklist part by takeoff item id', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.picklistURI = 'https://picklists';

      picklistService.getPicklistParts('1').subscribe();

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/listpicklistparts/1');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/listpicklistparts/1');
    });

    it('should catchError when an error occurs while getting picklist part by takeoff item id', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.picklistURI = 'https://picklists';
      const requestUri = config.picklistURI + '/listpicklistparts/2';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.getPicklistParts('2').subscribe();

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get picklist parts failed: ${expectedError}`, 'error');
    });
  });

  describe('addCustomItem', () => {
    it('should check request details while adding custom item', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const customItem = <CreateJobItemModel>{ fittingEntryId: '1' };

      config.picklistURI = 'https://picklists';

      picklistService.addCustomItem(customItem).subscribe();

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/addjobitem/');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/addjobitem/');
      expect(testRequest.request.body).toEqual(customItem);
      expect(testRequest.request.responseType).toEqual('text' as 'json');
    });

    it('should catchError when an error occurs while adding custom item', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const customItem = <CreateJobItemModel>{ fittingEntryId: '1' };

      config.picklistURI = 'https://picklists';
      const requestUri = config.picklistURI + '/addjobitem/';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.addCustomItem(customItem).subscribe();

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`add custom item failed: ${expectedError}`, 'error');
    });
  });

  describe('addBDItem', () => {
    it('should check request details while adding custom item', () => {
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const createCustomBDItemModel = <CreateCustomBDItemModel>{
        fittingEntryID: '1',
        estimateId: '2',
        picklistId: '3'
      };

      config.picklistURI = 'https://picklists';

      picklistService.addBDItem('1', '2', '3').subscribe();

      const testRequest = httpTestingController.expectOne(config.picklistURI + '/addcustombditem/');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.picklistURI + '/addcustombditem/');
      expect(testRequest.request.body).toEqual(createCustomBDItemModel);
      expect(testRequest.request.responseType).toEqual('text' as 'json');
    });

    it('should catchError when an error occurs while adding custom item', () => {
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const picklistService: PicklistService = TestBed.inject(PicklistService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.picklistURI = 'https://picklists';
      const requestUri = config.picklistURI + '/addcustombditem/';
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      picklistService.addBDItem('1', '2', '3').subscribe();

      const testRequest = httpTestingController.expectOne(requestUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(requestUri);

      const expectedError = `Http failure response for ${requestUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`add buildingdata item failed: ${expectedError}`, 'error');
    });
  });
});
