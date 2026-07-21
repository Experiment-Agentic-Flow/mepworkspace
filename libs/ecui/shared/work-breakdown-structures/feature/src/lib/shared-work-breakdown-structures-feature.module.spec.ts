import { waitForAsync, TestBed } from '@angular/core/testing';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { SharedWorkBreakdownStructuresFeatureModule } from './shared-work-breakdown-structures-feature.module';

describe('SharedWorkBreakdownStructuresFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedWorkBreakdownStructuresFeatureModule],
    }).compileComponents();
  });

  describe('constructor', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      const module = new SharedWorkBreakdownStructuresFeatureModule(new ModalUrlService());
      expect(module).toBeDefined();
    });
  });
});
