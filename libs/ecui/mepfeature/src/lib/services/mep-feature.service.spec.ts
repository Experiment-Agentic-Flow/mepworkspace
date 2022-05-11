import { MepFeatureConfigService } from '../config/MepFeatureConfigService';
import { TestBed, inject } from '@angular/core/testing';
import { MepFeatureService } from './mep-feature.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
//import { of } from 'rxjs';
import { MepFeatureConfig } from '../config/MepFeatureConfig';
import { MepFeatureAuthApi } from "../publicapi/MepFeatureAuthApi";

const config: MepFeatureConfig = <any>{};

describe('MepFeatureService', () => {
  beforeEach(() => {
    const appApi: MepFeatureAuthApi = <any>{
      logout() {}
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        MepFeatureService,
        { provide: MepFeatureConfigService, useFactory: () => config },
        { provide: MepFeatureAuthApi, useFactory: () => appApi }
      ]
    });
  });

  it('should be created', inject([MepFeatureService], (service: MepFeatureService) => {
    expect(service).toBeTruthy();
  }));

  describe('requestFeatureFlags()', async () => {
    it('should call httpClient GET with correct URL', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      config.featureFlagURI = 'https://dev-featureFlagServiceTest';
      service.fetchFeatureFlags();
      expect(service.fetchingFlag).toBeFalsy();
      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/flags/listavailable');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(config.featureFlagURI + '/flags/listavailable');
     });

    it('should return an observable that emits the result.', () => {
      const service: MepFeatureService = TestBed.inject(MepFeatureService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      config.featureFlagURI = 'https://dev-featureFlagServiceTest';

      service.fetchFeatureFlags();

      const testRequest = httpTestingController.expectOne(config.featureFlagURI + '/flags/listavailable');
      expect(service.fetchingFlag).toBeFalsy();

      const expectedFeatureFlags = ['UKFeatureFlag, USFeatureFlag'];
      testRequest.flush(expectedFeatureFlags);

      const emits = [];
      service.featureFlagsAcquired$.subscribe(featureFlagsAcquired => emits.push(featureFlagsAcquired));
      service.mepFeatureFlags$.subscribe(featureFlag => emits.push(featureFlag));

      expect(emits[0]).toEqual(true);
      expect(emits[1]).toEqual(['UKFeatureFlag, USFeatureFlag']);
      expect(service.fetchingFlag).toBeTruthy();
    });
  });
});
