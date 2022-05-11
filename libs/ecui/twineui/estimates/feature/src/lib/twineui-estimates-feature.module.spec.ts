import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiEstimatesFeatureModule } from './twineui-estimates-feature.module';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';

describe('TwineuiEstimatesFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiEstimatesFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiEstimatesFeatureModule(new ModalUrlService())).toBeDefined();
  });
});
