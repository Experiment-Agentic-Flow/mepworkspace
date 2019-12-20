import { TestBed } from '@angular/core/testing';

import { CompanySettingsService } from './company-settings.service';
import { PersistConfig, PersistConfigService } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';
import { NxModule } from '@nrwl/nx';
import { StoreModule } from '@ngrx/store';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CompanySettings } from '../models/company-settings.model';

const config: PersistConfig = <any>{};

let logsFacade: LogsFacade = <any> {
  saveLog() {}
};

describe('CompanySettingsService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [ NxModule.forRoot(), StoreModule.forRoot({}), HttpClientTestingModule ],
      providers: [
        CompanySettingsService,
        { provide: PersistConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacade }
      ]
    })
  );

  it('should be created', () => {
    const service: CompanySettingsService = TestBed.get(CompanySettingsService);
    expect(service).toBeTruthy();
  });

  describe('getcompanySettings', () => {
    it('should call getCompanySettings(accountId) and httpClient get with correct URL', () => {
      const service: CompanySettingsService = TestBed.get(CompanySettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.companySettingsURI = 'https://dev-companyserviceTest';

      const accountId = "123456";
      const results = [];
      service.getCompanySettings(accountId).subscribe( result => {
        results.push(result);
      });

      const resultToReturn = <any> {
        region: "UK",
        tenant: accountId,
        luckinsIdentifier: "94940055004600E4989D000059DF01070007B70037AAD565"
      };

      const testRequest = httpTestingController.expectOne(config.companySettingsURI + '/companysettings/' + accountId);
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.companySettingsURI + '/companysettings/' + accountId);
    });

    it('should catch 404 Error and return "" for region when the httpClient GET is called', () => {
      const service: CompanySettingsService = TestBed.get(CompanySettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.companySettingsURI = 'https://dev-companyserviceTest';

      const accountId = "123456";
      const companySettingsUri = config.companySettingsURI + '/companysettings/' + accountId;

      let results = [];
      service.getCompanySettings(accountId).subscribe(
        result => {
          results.push(result);
        }
      );

      const testRequest = httpTestingController.expectOne(companySettingsUri);

      const message = 'Server Error: Not Found';
      const code: number = 404;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(companySettingsUri);
      expect(results.length).toEqual(1);
      expect(results[0].region).toBe('');
    });

    it('should catchError when the httpClient GET throws an error', () => {
      const service: CompanySettingsService = TestBed.get(CompanySettingsService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      config.companySettingsURI = 'https://dev-companyserviceTest';

      const accountId = "123456";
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

  fdescribe('addCompanySettings', () => {
    it('should call addCompanySettings(settings) and httpClient POST with correct URL.', () => {
      const service: CompanySettingsService = TestBed.get(CompanySettingsService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.companySettingsURI = 'https://dev-companyserviceTest';

      const settings = <any> {
        region: "UK",
        tenant: "12345",
        luckinsIdentifier: "123456789101121321313131314534208018010"
      }

      let results = [];
      service.addCompanySettings(settings).subscribe(
        result => {
          results.push(result);
        }
      );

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

    it('should catchError when the httpClient POST throws an error', () => {
      const service: CompanySettingsService = TestBed.get(CompanySettingsService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      config.companySettingsURI = 'https://dev-companyserviceTest';

      const companySettingsUri = config.companySettingsURI + '/companysettings/';

      let errors = [];
      service.addCompanySettings(<any> CompanySettings).subscribe({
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
