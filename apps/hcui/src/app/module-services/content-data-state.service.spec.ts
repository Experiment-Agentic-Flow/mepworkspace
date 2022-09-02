import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ContentDataStateService } from './content-data-state.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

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
