import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ContentProvidersStateService } from './content-providers-state.service';

describe('ContentProvidersStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentProvidersStateService,
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProvidersStateService);
    expect(subject).toBeTruthy();
  });

  describe('isSplitPriceLaborEnabled$', () => {
    it('should provide false for isSplitPriceLaborEnabled', () => {
      const subject = TestBed.inject(ContentProvidersStateService);
      const emits = [];
      subject.isSplitPriceLaborEnabled$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(false);
    });
  });
});
