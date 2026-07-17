import { TestBed } from '@angular/core/testing';
import { SharedUnitsDataAccessModule } from './shared-units-data-access.module';

describe('SharedUnitsDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUnitsDataAccessModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedUnitsDataAccessModule).toBeDefined();
    });
  });
});
