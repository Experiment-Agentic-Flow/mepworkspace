import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsStateService } from './application-settings-state.service';
import { hot } from "jasmine-marbles";
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ApplicationSettingsStateService', () => {
  const customerFacadeStub = <any>{
    customer$: of(),
  };

  const featureFlagsApi = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsStateService,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ApplicationSettingsStateService);
    expect(subject).toBeTruthy();
  });
});
