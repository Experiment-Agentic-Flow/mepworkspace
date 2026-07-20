import { TestBed } from '@angular/core/testing';
import { SharedLabEqDbDataAccessModule } from './shared-labor-equip-databases-data-access.module';

describe('SharedLabEqDbDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedLabEqDbDataAccessModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedLabEqDbDataAccessModule).toBeDefined();
    });
  });
});
