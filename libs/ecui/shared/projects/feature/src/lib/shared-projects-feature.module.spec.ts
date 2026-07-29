import { TestBed } from '@angular/core/testing';
import { SharedProjectsFeatureModule } from './shared-projects-feature.module';
import { ModalUrlService } from '@hcworkspace/ecui/utils-common';

describe('SharedProjectsFeatureModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedProjectsFeatureModule],
    }).compileComponents();
  });

  describe('constructor', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(new SharedProjectsFeatureModule(new ModalUrlService())).toBeDefined();
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });
});
