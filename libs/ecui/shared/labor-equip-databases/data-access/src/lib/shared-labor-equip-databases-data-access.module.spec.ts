import { async, TestBed } from '@angular/core/testing';
import { SharedLabEqDbDataAccessModule } from './shared-labor-equip-databases-data-access.module';

describe('SharedLabEqDbDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedLabEqDbDataAccessModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedLabEqDbDataAccessModule).toBeDefined();
  });
});
