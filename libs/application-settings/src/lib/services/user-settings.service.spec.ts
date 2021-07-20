import { TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserData } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsConfig } from '../config/application-settings.config';
import { ApplicationSettingsConfigService } from '../config/application-settings-config.service';
import { UserSettingsService } from './user-settings.service';

const config: ApplicationSettingsConfig = <any>{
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
        { provide: ApplicationSettingsConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade }
      ]
    })
  );

  it('should be created', () => {
    const service: UserSettingsService = TestBed.inject(UserSettingsService);
    expect(service).toBeTruthy();
  });

  describe('getUserData', () => {
    it('should call getUserData and httpClient GET with correct URL', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
  });

  describe('getUserAppData', () => {
    it('should call getUserAppData and httpClient GET with correct URL', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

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
  });

  describe('getSelectedSymbolPoints', () => {
    it('should call getSelectedSymbolPoints and httpClient GET with correct url', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const symbolPointsURI = config.symbolPointsURI + '/UserSetting';
      const results = [];
      const symbolPointIds = <any>{
        value: 'mock user data'
      };
      service.getSelectedSymbolPoints().subscribe(result => {
        results.push(result);
      })

      const testRequest = httpTestingController.expectOne(symbolPointsURI);
      testRequest.flush(symbolPointIds);
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.symbolPointsURI + '/UserSetting');
      expect(results[0]).toEqual(symbolPointIds);
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const symbolPointsURI = config.symbolPointsURI + '/UserSetting';

      let errors = [];

      service.getSelectedSymbolPoints().subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(symbolPointsURI);
      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });
      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(symbolPointsURI);
    });
  });

  describe('saveSelectedSymbolPoints', () => {
    it('should call saveSelectedSymbolPoints and httpClient POST with correct url', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const results = [];
      const symbolPointIds = <any>{
        value: 'mock user data'
      };
      service.getSelectedSymbolPoints().subscribe(result => {
        results.push(result);
      })
      const symbolPointsURI = config.symbolPointsURI + '/UserSetting';
      const testRequest = httpTestingController.expectOne(symbolPointsURI);
      testRequest.flush(symbolPointIds);
      expect(results).toBeDefined();
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.symbolPointsURI + '/UserSetting');
      expect(results[0]).toEqual(symbolPointIds);
    });

    it('should catchError when the httpClient POST throws an error', () => {
      const service: UserSettingsService = TestBed.inject(UserSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const symbolPointsURI = config.symbolPointsURI + '/UserSetting';

      let errors = [];
      const symbolPointIDs: string[] = ['1', '2']
      service.saveSelectedSymbolPoints(symbolPointIDs).subscribe({
        error: result => {
          errors.push(result);
        }
      });

      const testRequest = httpTestingController.expectOne(symbolPointsURI);

      const message = 'Server Error';
      const code: number = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(errors.length).toEqual(1);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(config.symbolPointsURI + '/UserSetting');

    });
  })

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
