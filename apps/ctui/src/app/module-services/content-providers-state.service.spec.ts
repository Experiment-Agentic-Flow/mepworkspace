import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { ContentProvidersStateService } from './content-providers-state.service';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';

describe('ContentProvidersStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentProvidersStateService,
        { provide: LicenseFacade, useValue: {} }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProvidersStateService);
    expect(subject).toBeTruthy();
  });
});
