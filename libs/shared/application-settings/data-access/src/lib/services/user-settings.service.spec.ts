import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UserData } from '@hcworkspace/data-models/estimate-models';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { StoreModule } from '@ngrx/store';
import { UserSettingsService } from './user-settings.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

let mepToastService: MepToastService = <any>{
  error() {},
};

describe('UserSettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        UserSettingsService,
        { provide: APPLICATION_SETTINGS_BASE_URI, useFactory: () => 'https://applicationsettings' },
        { provide: MepToastService, useFactory: () => mepToastService },
      ],
    })
  );

  it('should be created', () => {
    const service: UserSettingsService = TestBed.inject(UserSettingsService);
    expect(service).toBeTruthy();
  });

  describe('getUserData', () => {
    it('should call getUserData and httpClient GET with correct URL', () => {
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];

      service.getUserData().subscribe((result) => {
        results.push(result);
      });

      const resultToReturn = <any>{
        value: 'mock user data',
      };

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/userdata');
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/userdata');
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let errors = [];

      service.getUserData().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/userdata');

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/userdata');
      expect(errors.length).toEqual(1);
    });
  });

  describe('saveUserData', () => {
    it('should call saveUserData and httpClient POST with correct URL', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

      const settings = <any>{
        value: 'mock user data',
      };

      const results = [];

      service.saveUserData(settings).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/userdata');
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/userdata');
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

      let errors = [];

      service.saveUserData(<any>UserData).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/userdata');

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/userdata');
    });
  });

  describe('getUserAppData', () => {
    it('should call getUserAppData and httpClient GET with correct URL', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const results = [];

      service.getUserAppData().subscribe((result) => {
        results.push(result);
      });

      const resultToReturn = <any>{
        value: 'mock user data',
      };

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/userappdata');
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/userappdata');
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      let errors = [];

      service.getUserAppData().subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/userappdata');

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/userappdata');
      expect(errors.length).toEqual(1);
    });
  });

  describe('saveUserAppData', () => {
    it('should call saveUserAppData and httpClient POST with correct URL', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const settings = <any>{
        value: 'mock user data',
      };

      const results = [];

      service.saveUserAppData(settings).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/userappdata');
      testRequest.flush(settings);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/userappdata');
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      let errors = [];

      service.saveUserAppData(<any>UserData).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/userappdata');

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/userappdata');
    });
  });
});
