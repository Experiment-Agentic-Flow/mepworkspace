import { TestBed } from '@angular/core/testing';
import { FormulasModelModule } from './formulas-model.module';

describe('FormulasModelModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormulasModelModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(FormulasModelModule).toBeDefined();
  });
});
