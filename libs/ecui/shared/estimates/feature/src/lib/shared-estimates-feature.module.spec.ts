import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatesFeatureModule, TwineTranslocoMissingHandler } from './shared-estimates-feature.module';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';

describe('SharedEstimatesFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedEstimatesFeatureModule],
    }).compileComponents();
  });

  describe('general', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(new SharedEstimatesFeatureModule(new ModalUrlService())).toBeDefined();

      const handler = new TwineTranslocoMissingHandler();
      expect(handler.handle('commands.tooltips.aaa')).toBeDefined();
      expect(handler.handle('key')).toBeDefined();
    });
  });
});
