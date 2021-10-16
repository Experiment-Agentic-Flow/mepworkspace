import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsService } from './application-settings.service';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

const config: ApplicationSettingsConfig = <any>{
  applicationSettingsURI: 'https://applicationsettingsTest',
};

let logsFacade: LogsFacade = <any>{
  saveLog() {},
};

describe('ApplicationSettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        ApplicationSettingsService,
        { provide: ApplicationSettingsConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade },
      ],
    })
  );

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

      const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/companydata');
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/companydata');
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const appSettingsUri = config.applicationSettingsURI + '/companydata';

      let errors = [];
      service.getApplicationSettings().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(appSettingsUri);

      const message = 'Server Error';
      const code: number = 500;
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

      const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/companydata', settings);
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();
      expect(results[0].region).toEqual(settings.region);
      expect(results[0].tenant).toEqual(settings.tenant);
      expect(results[0].luckinsIdentifier).toEqual(settings.luckinsIdentifier);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/companydata', settings);
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const appSettingsUri = config.applicationSettingsURI + '/companydata';

      const errors = [];
      service.saveApplicationSettings(<any>ApplicationSettings).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(appSettingsUri);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(appSettingsUri);

      const expectedError = `Http failure response for ${appSettingsUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`save Application Settings failed: ${expectedError}`, 'error');
    });
  });
});
