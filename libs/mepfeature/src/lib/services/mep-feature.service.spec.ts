import { MepFeatureConfigService } from '../config/MepFeatureConfigService';
import { TestBed, inject } from '@angular/core/testing';
import { MepFeatureService } from './mep-feature.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { MepFeatureConfig } from '../config/MepFeatureConfig';
import { MepFeatureAuthApi } from "../publicapi/MepFeatureAuthApi";

const config: MepFeatureConfig = <any>{};

describe('MepFeatureService', () => {
  beforeEach(() => {
    const logsFacadeStub = <any>{
      saveLog() {
        return of();
      }
    };

    const appApi: MepFeatureAuthApi = <any>{
      logout() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        MepFeatureService,
        { provide: MepFeatureConfigService, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: MepFeatureAuthApi, useFactory: () => appApi }
      ]
    });
  });

  it('should be created', inject([MepFeatureService], (service: MepFeatureService) => {
    expect(service).toBeTruthy();
  }));

  it('should set value to featureFlagsAcquired$ and mepFeatureFlags$ when getFeatureFlagsByGroup emits', async () => {
    const service: MepFeatureService = TestBed.get(MepFeatureService);
    spyOn(service, 'getFeatureFlagsByGroup').and.returnValue(of(['UKFeatureFlag, USFeatureFlag']));
    service.fetchFeatureFlagsByGroup(<any>{});

    let expectedFeatureFlags;
    service.mepFeatureFlags$.subscribe(result => {
      expectedFeatureFlags = result;
    });

    const expectedFeatureFlagsAcquired = [];
    service.featureFlagsAcquired$.subscribe(result => {
      expectedFeatureFlagsAcquired.push(result);
    });

    expect(expectedFeatureFlags).toEqual(['UKFeatureFlag, USFeatureFlag']);
    expect(expectedFeatureFlagsAcquired[0]).toEqual(true);
  });

  describe('getFeatureFlagsByGroup()', () => {
    it('should call httpClient GET with correct URL', () => {
      const service: MepFeatureService = TestBed.get(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      const group = 'UK';
      const result = service.getFeatureFlagsByGroup(group);
      expect(result).toBeTruthy();

      result.subscribe();

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/flags/listavailable/' + group);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.featureFlagURI + '/flags/listavailable/' + group);
    });

    it('should return an observable that emits the result.', () => {
      const service: MepFeatureService = TestBed.get(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      let featureFlags: string[];
      const group = 'UK';

      service.getFeatureFlagsByGroup(group).subscribe(result => (featureFlags = result));

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/flags/listavailable/' + group);

      const expectedFeatureFlags = ['UKFeatureFlag, USFeatureFlag', 'TruEst_App'];
      testRequest.flush(expectedFeatureFlags);

      expect(featureFlags).toEqual(expectedFeatureFlags);
    });

    it('should catchError when the httpClient GET throws an error for getFeatureFlagsByGroup', () => {
      const service: MepFeatureService = TestBed.get(MepFeatureService);
      const logsFacade: LogsFacade = TestBed.get(LogsFacade);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const group = 'UK';
      config.featureFlagURI = 'https://dev-featureFlagServiceTest';
      const dataUri = config.featureFlagURI + '/flags/listavailable/' + group;

      const errors = [];
      service.getFeatureFlagsByGroup(group).subscribe({ error: result => errors.push(result) });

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
  });

  describe('requestFeatureFlags()', async () => {
    it('should call httpClient GET with correct URL', () => {
      const service: MepFeatureService = TestBed.get(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';
      service.fetchFeatureFlags();

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/flags/listavailable');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.featureFlagURI + '/flags/listavailable');
    });

    it('should return an observable that emits the result.', () => {
      const service: MepFeatureService = TestBed.get(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.get(HttpTestingController);
      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      service.fetchFeatureFlags();

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/flags/listavailable');

      const expectedFeatureFlags = ['UKFeatureFlag, USFeatureFlag'];
      testRequest.flush(expectedFeatureFlags);

      const emits = [];
      service.featureFlagsAcquired$.subscribe(featureFlagsAcquired => emits.push(featureFlagsAcquired));
      service.mepFeatureFlags$.subscribe(featureFlag => emits.push(featureFlag));

      expect(emits[0]).toEqual(true);
      expect(emits[1]).toEqual(['UKFeatureFlag, USFeatureFlag']);
    });
  });
});
