import { waitForAsync, TestBed } from '@angular/core/testing';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { SharedCostLibraryFeatureModule } from './shared-cost-library-feature.module';

describe('SharedCostLibraryFeatureModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedCostLibraryFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(new SharedCostLibraryFeatureModule(new ModalUrlService())).toBeDefined();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });
});
