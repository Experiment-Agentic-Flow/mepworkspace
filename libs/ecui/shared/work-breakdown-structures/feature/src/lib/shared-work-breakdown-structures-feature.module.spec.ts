import { waitForAsync, TestBed } from '@angular/core/testing';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { SharedWorkBreakdownStructuresFeatureModule } from './shared-work-breakdown-structures-feature.module';

describe('SharedWorkBreakdownStructuresFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedWorkBreakdownStructuresFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    const module = new SharedWorkBreakdownStructuresFeatureModule(new ModalUrlService());
    expect(module).toBeDefined();
  });
});
