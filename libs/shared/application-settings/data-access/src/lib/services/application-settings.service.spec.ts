import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ApplicationSettings, LocalesRecord } from '@hcworkspace/shared/application-settings/model';

import { ApplicationSettingsService } from './application-settings.service';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';

let applicationServiceConfigStub: ApplicationSettingsConfig;

describe('ApplicationSettingsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ApplicationSettingsService,
        { provide: ApplicationSettingsConfigService, useFactory: () => applicationServiceConfigStub },
        { provide: LogsFacade, useFactory: () => MockService(LogsFacade) },
      ],
    });

    applicationServiceConfigStub = <any>{
      applicationSettingsURI: 'https://applicationsettingsTest',
      regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' },
      applicationHome: 'welcome',
    };
  });

  it('should be created', () => {
    const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
    expect(service).toBeTruthy();
  });

  describe('getApplicationSettings', () => {
    it('should call getApplicationSettings() from applicationsettings URL', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      service.getApplicationSettings().subscribe((result) => {
        results.push(result);
      });

      const resultToReturn = <any>{
        region: 'UK',
        tenant: '123456',
        luckinsIdentifier: '94940055004600E4989D000059DF01070007B70037AAD565',
      };

      const testRequest = httpTestingController.expectOne(
        applicationServiceConfigStub.applicationSettingsURI + '/companydata'
      );
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationServiceConfigStub.applicationSettingsURI + '/companydata');
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const appSettingsUri = applicationServiceConfigStub.applicationSettingsURI + '/companydata';

      const errors = [];
      service.getApplicationSettings().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(appSettingsUri);

      const message = 'Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(appSettingsUri);
      expect(errors.length).toEqual(1);

      const expectedError = `Http failure response for ${appSettingsUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`get Application Settings failed: ${expectedError}`, 'error');
    });
  });

  describe('saveApplicationSettings', () => {
    it('should call saveApplicationSettings(settings) from applicationsettings', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const settings = <any>{
        region: 'UK',
        tenant: '12345',
        luckinsIdentifier: '123456789101121321313131314534208018010',
      };

      const results = [];
      service.saveApplicationSettings(settings).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        applicationServiceConfigStub.applicationSettingsURI + '/companydata',
        settings
      );
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();
      expect(results[0].region).toEqual(settings.region);
      expect(results[0].tenant).toEqual(settings.tenant);
      expect(results[0].luckinsIdentifier).toEqual(settings.luckinsIdentifier);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(
        applicationServiceConfigStub.applicationSettingsURI + '/companydata',
        settings
      );
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const appSettingsUri = applicationServiceConfigStub.applicationSettingsURI + '/companydata';

      const errors = [];
      service.saveApplicationSettings(<any>ApplicationSettings).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(appSettingsUri);

      const message = 'Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(appSettingsUri);

      const expectedError = `Http failure response for ${appSettingsUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`save Application Settings failed: ${expectedError}`, 'error');
    });
  });
});
