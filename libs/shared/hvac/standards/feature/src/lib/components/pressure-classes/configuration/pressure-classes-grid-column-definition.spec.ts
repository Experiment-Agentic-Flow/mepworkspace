import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { PressureClassesGridColumnDefinition } from './pressure-classes-grid-column-definition';

describe('PressureClassesGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [PressureClassesGridColumnDefinition],
    });
  });

  it('should create', () => {
    const definitions = TestBed.inject(PressureClassesGridColumnDefinition);
    expect(definitions).toBeTruthy();
  });
});
