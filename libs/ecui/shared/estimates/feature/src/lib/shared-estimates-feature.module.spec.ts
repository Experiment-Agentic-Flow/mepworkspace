import { waitForAsync, TestBed } from '@angular/core/testing';
import { SharedEstimatesFeatureModule, TwineTranslocoMissingHandler } from './shared-estimates-feature.module';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';

describe('SharedEstimatesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedEstimatesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new SharedEstimatesFeatureModule(new ModalUrlService())).toBeDefined();

    const handler = new TwineTranslocoMissingHandler();
    expect(handler.handle('commands.tooltips.aaa')).toBeDefined();
    expect(handler.handle('key')).toBeDefined();
  });
});
