import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { inject, TestBed } from '@angular/core/testing';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { using } from 'jasmine-test-cases';
import { of } from 'rxjs';
import { MepFeatureConfig } from '../config/feature-flags-config';
import { MepFeatureConfigService } from '../config/feature-flags-config.service';
import { MepFeatureService } from './feature-flags.service';

const config: MepFeatureConfig = <any>{};

describe('MepFeatureService', () => {
  beforeEach(() => {
    const logsFacadeStub = <any>{
      saveLog() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        MepFeatureService,
        { provide: MepFeatureConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
      ],
    });
  });

  it('should be created', inject([MepFeatureService], (service: MepFeatureService) => {
    expect(service).toBeTruthy();
  }));

  describe('getFeatureFlagsByGroup()', () => {
    it('should call httpClient GET with correct URL', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      const group = 'UK';
      const result = service.getFeatureFlagsByGroup(group);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/v3/flags/listavailable/' + group);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.featureFlagURI + '/v3/flags/listavailable/' + group);
    });

    it('should return an observable that emits the result.', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      let featureFlags: string[];
      const group = 'UK';

      service.getFeatureFlagsByGroup(group).subscribe((result) => (featureFlags = result));

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/v3/flags/listavailable/' + group);

      const expectedFeatureFlags = ['UKFeatureFlag, USFeatureFlag', 'TruEst_App'];
      testRequest.flush(expectedFeatureFlags);

      expect(featureFlags).toEqual(expectedFeatureFlags);
    });

    it('should catchError when the httpClient GET throws an error for getFeatureFlagsByGroup', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const group = 'UK';
      config.featureFlagURI = 'https://dev-featureFlagServiceTest';
      const dataUri = config.featureFlagURI + '/v3/flags/listavailable/' + group;

      const errors = [];
      service.getFeatureFlagsByGroup(group).subscribe({ error: (result) => errors.push(result) });

      const testRequest = httpTestingController.expectOne(dataUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(dataUri);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${dataUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(
        `Request feature flags based on region failed: ${expectedError}`,
        'error'
      );
    });

    using
      .cases(<any>{ featureFlagsList: null }, <any>{ featureFlagsList: [] }, <any>{ featureFlagsList: ['Dummy_Flag'] })
      .it(
        'should throw an error when the service returns a null, empty result or does not have the default TruEst_App flag.',
        (serviceResponse) => {
          const service: MepFeatureService = TestBed.inject(MepFeatureService);
          const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
          const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
          const handleErrorSpy = spyOn(logsFacade, 'saveLog');

          config.featureFlagURI = 'https://dev-featureFlagServiceTest';
          const errors = [];
          const group = 'UK';

          service.getFeatureFlagsByGroup(group).subscribe({ error: (result) => errors.push(result) });
          const testRequest = httpTestingController.expectOne(
            config.featureFlagURI + '/v3/flags/listavailable/' + group
          );
          testRequest.flush(serviceResponse.featureFlagsList);

          expect(errors.length).toBe(1);
          const expectedError = `Request feature flags based on region failed: No flags loaded`;
          expect(handleErrorSpy).toHaveBeenCalledWith(expectedError, 'error');
        }
      );
  });

  describe('requestFeatureFlags()', () => {
    it('should call httpClient GET with correct URL', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      const result = service.requestFeatureFlags();
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/v3/flags/listavailable');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.featureFlagURI + '/v3/flags/listavailable');
    });

    it('should return an observable that emits the result.', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      let featureFlags: string[];

      service.requestFeatureFlags().subscribe((result) => (featureFlags = result));

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/v3/flags/listavailable');

      const expectedFeatureFlags = ['UKFeatureFlag, USFeatureFlag', 'TruEst_App'];
      testRequest.flush(expectedFeatureFlags);

      expect(featureFlags).toEqual(expectedFeatureFlags);
    });

    it('should catchError when the httpClient GET throws an error for requestFeatureFlags', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';
      const dataUri = config.featureFlagURI + '/v3/flags/listavailable';

      const errors = [];
      service.requestFeatureFlags().subscribe({ error: (result) => errors.push(result) });

      const testRequest = httpTestingController.expectOne(dataUri);

      const message = 'Internal Server Error';
      const code = 500;
      testRequest.flush(null, { status: code, statusText: `${message}` });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(dataUri);
      expect(errors.length).toBe(1);

      const expectedError = `Http failure response for ${dataUri}: ${code} ${message}`;
      expect(handleErrorSpy).toHaveBeenCalledWith(`Request feature flags failed: ${expectedError}`, 'error');
    });

    using
      .cases(<any>{ featureFlagsList: null }, <any>{ featureFlagsList: [] }, <any>{ featureFlagsList: ['Dummy_Flag'] })
      .it(
        'should throw an error when the service returns a null, empty result or does not have the default TruEst_App flag.',
        (serviceResponse) => {
          const service: MepFeatureService = TestBed.inject(MepFeatureService);
          const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
          const logsFacade: LogsFacade = TestBed.inject(LogsFacade);
          const handleErrorSpy = spyOn(logsFacade, 'saveLog');

          config.featureFlagURI = 'https://dev-featureFlagServiceTest';
          const errors = [];
          service.requestFeatureFlags().subscribe({ error: (result) => errors.push(result) });
          const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/v3/flags/listavailable');
          testRequest.flush(serviceResponse.featureFlagsList);

          expect(errors.length).toBe(1);
          const expectedError = `Request feature flags failed: No flags loaded`;
          expect(handleErrorSpy).toHaveBeenCalledWith(expectedError, 'error');
        }
      );
  });

  describe('isAvailableFeatureFlag()', () => {
    it('should return an observable that emits the result.', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      let isAvailable: boolean;
      const flagName = 'TruEst_DEV_EMSv4';

      service.isAvailableFeatureFlag(flagName).subscribe((result) => (isAvailable = result));

      const testRequest = httpTestingController.expectOne(`${config.featureFlagURI}/v3/flags/IsAvailable/${flagName}`);
     
      testRequest.flush(true);

      expect(isAvailable).toEqual(true);
      expect(testRequest.request.url).toEqual(`${config.featureFlagURI}/v3/flags/IsAvailable/${flagName}`);
    });
  });
});
