import { async, TestBed } from '@angular/core/testing';
import { TwineuiFormulaEngineDataAccessModule } from './twineui-formula-engine-data-access.module';

describe('TwineuiFormulaEngineDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [TwineuiFormulaEngineDataAccessModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(TwineuiFormulaEngineDataAccessModule).toBeDefined();
    TwineuiFormulaEngineDataAccessModule.forRoot(undefined);
  });
});
