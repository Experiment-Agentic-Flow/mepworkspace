import { async, TestBed } from '@angular/core/testing';
import { EsPropertiesTableModule } from './es-properties-table.module';

describe('EsPropertiesTableModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [EsPropertiesTableModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(EsPropertiesTableModule).toBeDefined();
  });
});
