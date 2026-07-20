import { TestBed } from '@angular/core/testing';
import { SharedFormulasDataAccessModule } from './shared-formulas-data-access.module';

describe('SharedFormulasDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedFormulasDataAccessModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedFormulasDataAccessModule).toBeDefined();
    });
  });
});
