import { async, TestBed } from '@angular/core/testing';
import { SharedUnitsDataAccessModule } from './shared-units-data-access.module';

describe('SharedUnitsDataAccessModule', () => {
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [SharedUnitsDataAccessModule]
    }).compileComponents();
  });

  it('should create', () => {
    expect(SharedUnitsDataAccessModule).toBeDefined();
  });
});
