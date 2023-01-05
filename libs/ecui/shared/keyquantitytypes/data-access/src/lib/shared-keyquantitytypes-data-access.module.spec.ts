import { async, TestBed } from '@angular/core/testing';
import { SharedCostTypesDataAccessModule } from './shared-keyquantitytypes-data-access.module';

describe('SharedCostTypesDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedCostTypesDataAccessModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedCostTypesDataAccessModule).toBeDefined();
  });
});
