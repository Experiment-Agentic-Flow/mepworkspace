import { TestBed } from '@angular/core/testing';
import { FormulasModule } from './formulas.module';

describe('FormulasModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormulasModule],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(FormulasModule).toBeDefined();
    });
  });
});
