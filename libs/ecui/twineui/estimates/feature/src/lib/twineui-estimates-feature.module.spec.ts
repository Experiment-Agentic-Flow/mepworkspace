import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiEstimatesFeatureModule, TwineTranslocoMissingHandler } from './twineui-estimates-feature.module';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';

describe('TwineuiEstimatesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiEstimatesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiEstimatesFeatureModule(new ModalUrlService())).toBeDefined();

    const handler = new TwineTranslocoMissingHandler();
    expect(handler.handle('commands.tooltips.aaa')).toBeDefined();
    expect(handler.handle('key')).toBeDefined();
  });
});
