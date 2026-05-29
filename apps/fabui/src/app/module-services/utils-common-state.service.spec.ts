import { TestBed } from '@angular/core/testing';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EMPTY, of } from 'rxjs';
import { UtilsCommonStateService } from './utils-common-state.service';

describe('UtilsCommonStateService', () => {
  let mockFeatureFlagsApi: { featureFlagData$: any };

  beforeEach(() => {
    jest.resetAllMocks();
    mockFeatureFlagsApi = { featureFlagData$: EMPTY };

    TestBed.configureTestingModule({
      providers: [
        UtilsCommonStateService,
        { provide: FeatureFlagsApi, useValue: mockFeatureFlagsApi },
      ],
    });
  });

  it('should be created', () => {
    // Act
    const subject = TestBed.inject(UtilsCommonStateService);

    // Assert
    expect(subject).toBeTruthy();
  });

  it('should expose featureFlagData$ from FeatureFlagsApi', () => {
    // Arrange
    const featureFlagData$ = of({ someFlag: true });
    mockFeatureFlagsApi.featureFlagData$ = featureFlagData$;
    TestBed.overrideProvider(FeatureFlagsApi, { useValue: mockFeatureFlagsApi });

    // Act
    const subject = TestBed.inject(UtilsCommonStateService);

    // Assert
    expect(subject.featureFlagData$).toBe(featureFlagData$);
  });
});
