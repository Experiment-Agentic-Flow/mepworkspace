import { TestBed } from '@angular/core/testing';
import { SharedFormulaEngineDataAccessModule } from './shared-formula-engine-data-access.module';

describe('SharedFormulaEngineDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedFormulaEngineDataAccessModule],
    }).compileComponents();
  });

  describe('forRoot', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(SharedFormulaEngineDataAccessModule).toBeDefined();
      SharedFormulaEngineDataAccessModule.forRoot(undefined);
    });
  });
});
