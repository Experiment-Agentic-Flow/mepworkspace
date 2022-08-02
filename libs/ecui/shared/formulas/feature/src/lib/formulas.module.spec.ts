import { TestBed } from '@angular/core/testing';
import { FormulasModule } from './formulas.module';

describe('FormulasModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormulasModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(FormulasModule).toBeDefined();
  });
});
