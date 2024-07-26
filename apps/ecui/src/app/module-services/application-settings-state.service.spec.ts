import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsStateService } from './application-settings-state.service';
import { MockService } from 'ng-mocks';
import { FeatureFlagsApiService } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ApplicationSettingsStateService', () => {
  const customerFacadeStub = <any>{
    customer$: of(),
  };

  const featureFlagsApiService = MockService(FeatureFlagsApiService,{
    featureFlagData$: EMPTY
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsStateService,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiService },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ApplicationSettingsStateService);
    expect(subject).toBeTruthy();
  });
});
