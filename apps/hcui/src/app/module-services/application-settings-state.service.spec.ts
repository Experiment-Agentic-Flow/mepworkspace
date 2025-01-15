import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsApiService } from './application-settings-state.service';
import { hot } from 'jasmine-marbles';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ApplicationSettingsApiService', () => {
  const customerFacadeStub = <any>{
    customer$: of(),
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
