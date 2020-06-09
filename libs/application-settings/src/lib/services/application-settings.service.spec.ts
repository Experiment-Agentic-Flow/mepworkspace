import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserData } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { ApplicationSettingsService } from './application-settings.service';

const config: ApplicationSettingsConfig = {
  companySettingsURI: 'https://companyserviceTest',
  applicationSettingsURI: 'https://applicationsettingsTest'
};

let logsFacade: LogsFacade = <any>{
  saveLog() { }
};

describe('ApplicationSettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        ApplicationSettingsService,
        { provide: ApplicationSettingsConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade }
      ]
    })
  );

  it('should be created', () => {
    const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
    expect(service).toBeTruthy();
  });

  describe('getUserData', () => {
    it('should call getUserData and httpClient GET with correct URL', () => {
      const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const results = [];

      service.getUserData().subscribe(result => {
        results.push(result);
      });

      const resultToReturn = <any>{
        value: 'mock user data'
      };

      const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/userdata');
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/userdata');
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const applicationSettingsURI = config.applicationSettingsURI + '/userdata';
      let errors = [];

      service.getUserData().subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationSettingsURI);
      expect(errors.length).toEqual(1);
    });
  });

  describe('saveUserData', () => {
    it('should call saveUserData and httpClient POST with correct URL', () => {
      const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const settings = <any>{
        value: 'mock user data'
      };

      const results = [];

      service.saveUserData(settings).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/userdata');
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/userdata');
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const applicationSettingsURI = config.applicationSettingsURI + '/userdata';

      let errors = [];

      service.saveUserData(<any>UserData).subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI);
    });
  })

  describe('getUserAppData', () => {
    it('should call getUserAppData and httpClient GET with correct URL', () => {
      const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const results = [];

      service.getUserAppData().subscribe(result => {
        results.push(result);
      });

      const resultToReturn = <any>{
        value: 'mock user data'
      };

      const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/userappdata');
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/userappdata');
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const applicationSettingsURI = config.applicationSettingsURI + '/userappdata';
      let errors = [];

      service.getUserAppData().subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationSettingsURI);
      expect(errors.length).toEqual(1);
    });
  });

  describe('saveUserAppData', () => {
    it('should call saveUserAppData and httpClient POST with correct URL', () => {
      const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const settings = <any>{
        value: 'mock user data'
      };

      const results = [];

      service.saveUserAppData(settings).subscribe(result => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/userappdata');
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/userappdata');
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: ApplicationSettingsService = TestBed.get(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      const applicationSettingsURI = config.applicationSettingsURI + '/userappdata';

      let errors = [];

      service.saveUserAppData(<any>UserData).subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI);
    });
  })
});
