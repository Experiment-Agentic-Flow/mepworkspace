import { async, TestBed } from '@angular/core/testing';
import { TwineuiCostTypesDataAccessModule } from './twineui-cost-types-data-access.module';

describe('TwineuiCostTypesDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TwineuiCostTypesDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TwineuiCostTypesDataAccessModule).toBeDefined();
  });
});
