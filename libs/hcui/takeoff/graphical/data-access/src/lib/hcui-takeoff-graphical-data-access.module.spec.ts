import { waitForAsync, TestBed } from '@angular/core/testing';
import { HcuiTakeoffGraphicalDataAccessModule } from './hcui-takeoff-graphical-data-access.module';

describe('HcuiTakeoffGraphicalDataAccessModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HcuiTakeoffGraphicalDataAccessModule],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HcuiTakeoffGraphicalDataAccessModule).toBeDefined();
  });
});
