import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { TakeoffHvacFeatureStateService  } from './takeoff-hvac-feature-state.service';
import { MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('TakeoffHvacStateService', () => {
  beforeEach(() => {
    const contentProviderFactoryStub: ContentProviderFactory = <any>{
      hvacContentProviders$: of(),
    };

    const featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY
    })

    TestBed.configureTestingModule({
      providers: [
        TakeoffHvacFeatureStateService ,
        { provide: ContentProviderFactory, useFactory: () => contentProviderFactoryStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffHvacFeatureStateService );
    expect(subject).toBeTruthy();
  });

  it('should provide hvacContentProviders$', () => {
    const providerFactory = TestBed.inject(ContentProviderFactory);
    providerFactory.hvacContentProviders$ = of(<any>{id: 1234});

    const emits = [];
    const subject = TestBed.inject(TakeoffHvacFeatureStateService ) as TakeoffHvacFeatureStateService ;
    subject.hvacContentProviders$.subscribe((e) => emits.push(e));
    expect(emits[0]).toEqual({id: 1234});
  });

  [true, false].forEach((testcase) => {
    it('should set featureHvacDynamicForms', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureFlagData$ = of({ TruEst_Hvac_Dynamic_Forms: testcase } as FeatureToggleData);
      const subject = TestBed.inject(TakeoffHvacFeatureStateService);

      const emits = [];
      subject.featureHvacDynamicForms$.subscribe((featureHvacDynamicForms) => emits.push(featureHvacDynamicForms));

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual(testcase);
    });
  });
});
