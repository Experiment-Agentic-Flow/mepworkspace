import { waitForAsync, TestBed } from '@angular/core/testing';
import { TwineuiCostLibraryFeatureModule } from './twineui-cost-library-feature.module';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';

describe('TwineuiCostLibraryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiCostLibraryFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new TwineuiCostLibraryFeatureModule(new ModalUrlService())).toBeDefined();
  });
});
