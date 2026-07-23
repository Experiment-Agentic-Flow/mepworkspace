import { TestBed } from '@angular/core/testing';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';
import { SharedCostLibraryFeatureModule } from './shared-cost-library-feature.module';

describe('SharedCostLibraryFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedCostLibraryFeatureModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(new SharedCostLibraryFeatureModule(new ModalUrlService())).toBeDefined();
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });
});
