import { async, TestBed } from '@angular/core/testing';
import { EsFiltersModule } from './es-filters.module';

describe('EsFiltersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EsFiltersModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(EsFiltersModule).toBeDefined();
  });
});
