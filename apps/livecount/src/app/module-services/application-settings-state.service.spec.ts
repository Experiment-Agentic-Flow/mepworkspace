import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jest-marbles';
import { ApplicationSettingsApiService } from './application-settings-state.service';

describe('ApplicationSettingsApiService', () => {
  const customerFacadeStub = <any>{
    customer$: EMPTY,
  };

  const featureFlagsApi = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsApiService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ApplicationSettingsApiService);
    expect(subject).toBeTruthy();
  });
  
});
