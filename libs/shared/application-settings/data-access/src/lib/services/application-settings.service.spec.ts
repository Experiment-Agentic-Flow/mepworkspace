import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApplicationSettingsService } from './application-settings.service';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';

describe('ApplicationSettingsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ApplicationSettingsService,
        { provide: APPLICATION_SETTINGS_BASE_URI, useFactory: () => 'https://applicationsettings' },
      ],
    });
  });

  it('should be created', () => {
    const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
    expect(service).toBeTruthy();
  });

  describe('getApplicationSettings', () => {
    it('should call getApplicationSettings() from applicationsettings URL', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

      const results = [];
      service.getApplicationSettings().subscribe((result) => {
        results.push(result);
      });

      const resultToReturn = <any>{
        region: 'UK',
        tenant: '123456',
      };

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/companydata');
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/companydata');
    });
  });

  describe('saveApplicationSettings', () => {
    it('should call saveApplicationSettings(settings) from applicationsettings', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

      const settings = <any>{
        region: 'UK',
        tenant: '12345',
      };

      const results = [];
      service.saveApplicationSettings(settings).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/companydata', settings);
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();
      expect(results[0].region).toEqual(settings.region);
      expect(results[0].tenant).toEqual(settings.tenant);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/companydata');
      expect(testRequest.request.body).toEqual(settings);
    });
  });
});
