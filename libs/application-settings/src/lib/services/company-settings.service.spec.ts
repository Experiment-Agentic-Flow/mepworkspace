import { TestBed } from '@angular/core/testing';
import { CompanySettingsService } from './company-settings.service';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of, EMPTY } from 'rxjs';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { AppSettingsStateService } from '../application-services/state.service';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

const config: ApplicationSettingsConfig = <any> {
  companySettingsURI: 'https://companyserviceTest',
  applicationSettingsURI: 'https://applicationsettingsTest'
};

let logsFacade: LogsFacade = <any>{
  saveLog() {}
};

let appSettingsStateService: AppSettingsStateService = <any>{
  featureAppSettings$: EMPTY
};

describe('CompanySettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        CompanySettingsService,
        { provide: ApplicationSettingsConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: AppSettingsStateService, useFactory: () => appSettingsStateService }
      ]
    })
  );

  it('should be created', () => {
    const service: CompanySettingsService = TestBed.inject(CompanySettingsService);
    expect(service).toBeTruthy();
  });

  describe('getcompanySettings', () => {
    it('should call getCompanySettings(accountId) and httpClient get with correct URL', () => {
      const service: CompanySettingsService = TestBed.inject(CompanySettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.featureAppSettings$ = of(false);

      const accountId = '123456';
      const results = [];

      service.getCompanySettings(accountId).subscribe(result => {
        results.push(result);
      });

      const resultToReturn = <any>{
        region: 'UK',
        tenant: accountId,
        luckinsIdentifier: '94940055004600E4989D000059DF01070007B70037AAD565'
      };

      const testRequest = httpTestingController.expectOne(config.companySettingsURI + '/companysettings/' + accountId);
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.companySettingsURI + '/companysettings/' + accountId);
    });

    it('should call getCompanySettings(accountId) from applicationsettings when featureAppSettings is true', () => {
      const service: CompanySettingsService = TestBed.inject(CompanySettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.featureAppSettings$ = of(true);

      const accountId = '123456';
      const results = [];
      service.getCompanySettings(accountId).subscribe(result => {
        results.push(result);
      });

      const resultToReturn = <any>{
        region: 'UK',
        tenant: accountId,
        luckinsIdentifier: '94940055004600E4989D000059DF01070007B70037AAD565'
      };

      const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/companydata/' + accountId);
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/companydata/' + accountId);
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: CompanySettingsService = TestBed.inject(CompanySettingsService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.featureAppSettings$ = of(false);

      const accountId = '123456';
      const companySettingsUri = config.companySettingsURI + '/companysettings/' + accountId;

      let errors = [];
      service.getCompanySettings(accountId).subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(companySettingsUri);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(companySettingsUri);
      expect(errors.length).toEqual(1);

      const expectedError = `Http failure response for ${companySettingsUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get Company Settings failed: ${expectedError}`, 'error');
    });
  });

  describe('saveCompanySettings', () => {
    it('should call saveCompanySettings(settings) and httpClient POST with correct URL.', () => {
      const service: CompanySettingsService = TestBed.inject(CompanySettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.featureAppSettings$ = of(false);

      const settings = <any>{
        region: 'UK',
        tenant: '12345',
        luckinsIdentifier: '123456789101121321313131314534208018010'
      };

      const results = [];
      service.saveCompanySettings(settings).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(config.companySettingsURI + '/companysettings/', settings);
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();
      expect(results[0].region).toEqual(settings.region);
      expect(results[0].tenant).toEqual(settings.tenant);
      expect(results[0].luckinsIdentifier).toEqual(settings.luckinsIdentifier);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.companySettingsURI + '/companysettings/', settings);
    });

    it('should call saveCompanySettings(settings) from applicationsettings when featureAppSettings is true', () => {
      const service: CompanySettingsService = TestBed.inject(CompanySettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.featureAppSettings$ = of(true);

      const settings = <any>{
        region: 'UK',
        tenant: '12345',
        luckinsIdentifier: '123456789101121321313131314534208018010'
      };

      const results = [];
      service.saveCompanySettings(settings).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/companydata/', settings);
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();
      expect(results[0].region).toEqual(settings.region);
      expect(results[0].tenant).toEqual(settings.tenant);
      expect(results[0].luckinsIdentifier).toEqual(settings.luckinsIdentifier);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/companydata/', settings);
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: CompanySettingsService = TestBed.inject(CompanySettingsService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const appSettingsStateService: AppSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.featureAppSettings$ = of(false);

      const companySettingsUri = config.companySettingsURI + '/companysettings/';

      const errors = [];
      service.saveCompanySettings(<any>CompanySettings).subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(companySettingsUri);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(companySettingsUri);

      const expectedError = `Http failure response for ${companySettingsUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`save Company Settings failed: ${expectedError}`, 'error');
    });
  });
});
