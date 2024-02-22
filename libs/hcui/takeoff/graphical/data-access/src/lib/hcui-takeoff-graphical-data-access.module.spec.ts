import { TestBed } from '@angular/core/testing';
import { HcuiTakeoffGraphicalDataAccessModule } from './hcui-takeoff-graphical-data-access.module';

describe('HcuiTakeoffGraphicalDataAccessModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HcuiTakeoffGraphicalDataAccessModule],
    }).compileComponents();
  });

  it('should create', () => {
    expect(HcuiTakeoffGraphicalDataAccessModule).toBeDefined();
  });
});
