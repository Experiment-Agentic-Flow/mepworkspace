import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { SharedEstimatesDataAccessStateService } from './shared-estimates-data-access-state.service';

describe('SharedEstimatesDataAccessStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedEstimatesDataAccessStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedEstimatesDataAccessStateService);
    expect(subject).toBeTruthy();
  });
});
