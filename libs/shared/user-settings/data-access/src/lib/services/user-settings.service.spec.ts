import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserData } from '@hcworkspace/data-models/estimate-models';

import { UserSettingsService } from './user-settings.service';
import { UserSettingsConfigService } from '../config/user-settings-config.service';
import { UserSettingsConfig } from '../config/user-settings.config';

const config: UserSettingsConfig = <any>{
  applicationSettingsURI: 'https://applicationsettingsTest',
  symbolPointsURI: 'https://symbolpointsTest'
};

let logsFacade: LogsFacade = <any>{
  saveLog() { }
};

describe('UserSettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule],
      providers: [
        UserSettingsService,
        { provide: UserSettingsConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade }
      ]
    })
  );

  it('should be created', () => {
    const service: UserSettingsService = TestBed.inject(UserSettingsService);
    expect(service).toBeTruthy();
  });

  describe('UserAppAndCustomerData', () => {
    describe('saveUserAppData', () => {
      it('should call userappandcompanydata and httpClient GET with correct URL', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const results = [];

        service.getUserAppAndCustomerData().subscribe(result => {
          results.push(result);
        });

        const resultToReturn = <any>{
          value: 'mock user app  & customer data'
        };

        const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/userappandcompanydata');
        testRequest.flush(resultToReturn);

        expect(results.length).toEqual(1);
        expect(results[0]).toEqual(resultToReturn);

        expect(testRequest.request.method).toEqual('GET');
        expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/userappandcompanydata');
      });

      it('should catchError when the httpClient GET throws an error', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const applicationSettingsURI = config.applicationSettingsURI + '/userappandcompanydata';
        let errors = [];

        service.getUserAppAndCustomerData().subscribe({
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
      it('should call saveUserAppAndCustomer and httpClient POST with correct URL', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const settings = <any>{
          value: 'mock user app & customer data'
        };

        const results = [];

        service.saveUserAppAndCustomerData(settings).subscribe(result => {
          results.push(result);
        });

        const testRequest = httpTestingController.expectOne(config.applicationSettingsURI + '/userappandcompanydata');
        testRequest.flush(settings);

        expect(results).toBeDefined();
        expect(results[0]).toBeDefined();

        expect(testRequest.request.method).toEqual('POST');
        expect(testRequest.request.url).toEqual(config.applicationSettingsURI + '/userappandcompanydata');
      });

      it('should catchError when the httpClient POST throws an error', () => {
        const service: UserSettingsService = TestBed.inject(UserSettingsService);
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const applicationSettingsURI = config.applicationSettingsURI + '/userappandcompanydata';

        let errors = [];

        service.saveUserAppAndCustomerData(<any>UserData).subscribe({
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
    });
  });
});
