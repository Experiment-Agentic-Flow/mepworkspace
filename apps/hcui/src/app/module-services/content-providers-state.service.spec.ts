import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { ContentProvidersStateService } from './content-providers-state.service';

describe('ContentProvidersStateService', () => {
  beforeEach(() => {
    const estimateFacadeMock = MockService(EstimatesFacade);
    const licenseFacadeMock = MockService(LicenseFacade, { featureFlagData$: EMPTY });

    TestBed.configureTestingModule({
      providers: [
        ContentProvidersStateService,
        { provide: EstimatesFacade, useFactory: () => estimateFacadeMock },
        { provide: LicenseFacade, useFactory: () => licenseFacadeMock },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProvidersStateService);
    expect(subject).toBeTruthy();
  });
});
