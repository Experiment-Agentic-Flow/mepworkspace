import { TestBed } from '@angular/core/testing';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserData } from '@hcworkspace/data-models/estimate-models';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { UserSettingsService } from './user-settings.service';
import { UserSettingsConfig } from '../config/user-settings.config';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

const config: UserSettingsConfig = <UserSettingsConfig>{
  symbolPointsURI: 'https://symbolpointsTest',
  applicationId: 'mock-app-id',
  hideSucessToast: false,
  hideFailureToast: false,
};

let mepToastService: MepToastService = <any>{
  error() {},
};

describe('UserSettingsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        UserSettingsService,
        { provide: UserSettingsConfig, useFactory: () => config },
        { provide: MepToastService, useFactory: () => mepToastService },
        { provide: APPLICATION_SETTINGS_BASE_URI, useValue: 'https://applicationsettingsTest' },
      ],
    });
  });

  it('should be created', () => {
    const service: UserSettingsService = TestBed.inject(UserSettingsService);
    expect(service).toBeTruthy();
  });

  describe('UserAppAndCustomerData', () => {
    describe('getUserAppAndCustomerData', () => {
      it('should call userappandcustomerdata and httpClient GET with correct URL & application id', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

        const results = [];

        service.getUserAppAndCustomerData().subscribe((result) => {
          results.push(result);
        });

        const resultToReturn = <any>{
          value: 'mock user app  & customer data',
        };

        const testRequest = httpTestingController.expectOne(applicationSettingsBaseURI + '/userappandcustomerdata');
        testRequest.flush(resultToReturn);

        expect(results.length).toEqual(1);
        expect(results[0]).toEqual(resultToReturn);

        expect(testRequest.request.headers.get('X-Application')).toEqual('mock-app-id');

        expect(testRequest.request.method).toEqual('GET');
        expect(testRequest.request.url).toEqual(applicationSettingsBaseURI + '/userappandcustomerdata');
      });

      it('should catchError when the httpClient GET throws an error', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

        const applicationSettingsURI = applicationSettingsBaseURI + '/userappandcustomerdata';
        let errors = [];

        service.getUserAppAndCustomerData().subscribe({
          error: (result) => {
            errors.push(result);
          },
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

    describe('saveUserAppAndCustomerData', () => {
      it('should call saveUserAppAndCustomerData and httpClient POST with correct URL & application id', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

        const settings = <any>{
          value: 'mock user app & customer data',
        };

        const results = [];

        service.saveUserAppAndCustomerData(settings).subscribe((result) => {
          results.push(result);
        });

        const testRequest = httpTestingController.expectOne(applicationSettingsBaseURI + '/userappandcustomerdata');
        testRequest.flush(settings);

        expect(results).toBeDefined();
        expect(results[0]).toBeDefined();

        expect(testRequest.request.headers.get('X-Application')).toEqual('mock-app-id');

        expect(testRequest.request.method).toEqual('POST');
        expect(testRequest.request.url).toEqual(applicationSettingsBaseURI + '/userappandcustomerdata');
      });

      it('should catchError when the httpClient POST throws an error', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

        const applicationSettingsURI = applicationSettingsBaseURI + '/userappandcustomerdata';

        let errors = [];

        service.saveUserAppAndCustomerData(<any>UserData).subscribe({
          error: (result) => {
            errors.push(result);
          },
        });

        const testRequest = httpTestingController.expectOne(applicationSettingsURI);

        const message = 'Server Error';
        const code: number = 500;
        testRequest.flush(null, { status: code, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(testRequest.request.method).toEqual('POST');
        expect(testRequest.request.url).toEqual(applicationSettingsURI);
      });
    });

    describe('updateUserAppAndCustomerData', () => {
      it('should call updateUserAppAndCustomerData and httpClient POST with correct URL & application id', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

        const settings = <any>{
          value: 'mock user app & customer data',
        };

        const results = [];

        service.updateUserAppAndCustomerData('mock-property', settings).subscribe((result) => {
          results.push(result);
        });

        const testRequest = httpTestingController.expectOne(
          applicationSettingsBaseURI + '/userappandcustomerdata/update'
        );
        testRequest.flush(settings);

        expect(results).toBeDefined();
        expect(results[0]).toBeDefined();

        expect(testRequest.request.headers.get('X-Application')).toEqual('mock-app-id');

        expect(testRequest.request.method).toEqual('POST');
        expect(testRequest.request.url).toEqual(applicationSettingsBaseURI + '/userappandcustomerdata/update');
      });

      it('should catchError when the httpClient POST throws an error', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const applicationSettingsBaseURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

        const applicationSettingsURI = applicationSettingsBaseURI + '/userappandcustomerdata/update';

        let errors = [];

        service.updateUserAppAndCustomerData(<any>String, <any>UserData).subscribe({
          error: (result) => {
            errors.push(result);
          },
        });

        const testRequest = httpTestingController.expectOne(applicationSettingsURI);

        const message = 'Server Error';
        const code: number = 500;
        testRequest.flush(null, { status: code, statusText: `${message}` });

        expect(errors.length).toEqual(1);
        expect(testRequest.request.method).toEqual('POST');
        expect(testRequest.request.url).toEqual(applicationSettingsURI);
      });
    });
  });

  it('should return default toast config', () => {
    expect(config.hideFailureToast).toBeFalse();
    expect(config.hideSucessToast).toBeFalse();
  });
});
