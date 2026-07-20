import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApplicationSettingsService } from './application-settings.service';
import { APPLICATION_SETTINGS_BASE_URI } from '@hcworkspace/shared/application-settings/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';

describe('ApplicationSettingsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ApplicationSettingsService,
        { provide: APPLICATION_SETTINGS_BASE_URI, useFactory: () => 'https://applicationsettings' },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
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

    it('should catchError when the httpClient GET throws an error', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const mepToastService: MepToastService = TestBed.inject(MepToastService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);
      const handleErrorSpy = jest.spyOn(mepToastService, 'error');

      const appSettingsUri = applicationSettingsURI + '/companydata';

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

      expect(handleErrorSpy).toHaveBeenCalledWith('Something went wrong. Please try again later.');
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

    it('should catchError when the httpClient POST throws an error', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const mepToastService: MepToastService = TestBed.inject(MepToastService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = jest.spyOn(mepToastService, 'error');
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

      const appSettingsUri = applicationSettingsURI + '/companydata';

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

      expect(handleErrorSpy).toHaveBeenCalledWith('Something went wrong. Please try again later.');
    });
  });
  describe('getCompanyDetails', () => {
    it('should call getCompanyDetails() from applicationsettings URL', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

      const results = [];
      service.getCompanyDetails('customerID').subscribe((result) => {
        results.push(result);
      });

      const resultToReturn = <any>{
        name: 'Test Company',
        address: '123 Main St',
      };

      const testRequest = httpTestingController.expectOne(
        applicationSettingsURI + '/companydetails?customerId=customerID'
      );
      testRequest.flush(resultToReturn);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(resultToReturn);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/companydetails?customerId=customerID');
    });
  });

  describe('saveCompanyDetails', () => {
    it('should call saveCompanyDetails from applicationsettings', () => {
      const service: ApplicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const applicationSettingsURI = TestBed.inject(APPLICATION_SETTINGS_BASE_URI);

      const companyDetails = <any>{
        name: 'Test Company',
        address: '123 Main St',
      };

      const results = [];
      service.saveCompanyDetails(companyDetails).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(applicationSettingsURI + '/companydetails', companyDetails);
      testRequest.flush(companyDetails);

      expect(results).toBeDefined();
      expect(results[0]).toBeDefined();
      expect(results[0].name).toEqual(companyDetails.name);
      expect(results[0].address).toEqual(companyDetails.address);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(applicationSettingsURI + '/companydetails');
      expect(testRequest.request.body).toEqual(companyDetails);
    });
  });
});
