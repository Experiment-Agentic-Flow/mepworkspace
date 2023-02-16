import { async, TestBed } from '@angular/core/testing';
import { SharedFormulaEngineDataAccessModule } from './shared-formula-engine-data-access.module';

describe('SharedFormulaEngineDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedFormulaEngineDataAccessModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedFormulaEngineDataAccessModule).toBeDefined();
    SharedFormulaEngineDataAccessModule.forRoot(undefined);
  });
});
