import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ContentDataStateService } from './content-data-state.service';

describe('ContentDataStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentDataStateService,
        { provide: EstimatesFacade, useValue: {} },
        { provide: LicenseFacade, useValue: {} },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentDataStateService);
    expect(subject).toBeTruthy();
  });
});
