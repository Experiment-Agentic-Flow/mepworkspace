import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiWorkBreakdownStructuresFeatureModule } from './twineui-work-breakdown-structures-feature.module';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';

describe('TwineuiWorkBreakdownStructuresFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiWorkBreakdownStructuresFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    const module = new TwineuiWorkBreakdownStructuresFeatureModule(new ModalUrlService());
    expect(module).toBeDefined();
  });
});
