import { async, TestBed } from '@angular/core/testing';
import { SharedFormulasDataAccessModule } from './shared-formulas-data-access.module';

describe('SharedFormulasDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedFormulasDataAccessModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedFormulasDataAccessModule).toBeDefined();
  });
});
